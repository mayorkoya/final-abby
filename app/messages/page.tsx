"use client";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  MoreVertical,
  Filter,
  ArrowLeft,
  User,
  Clock,
  CheckCheck,
  Plus,
} from "lucide-react";
import { supabase } from "@/lib/supabase/client";
import Header from "@/components/Header";

// interface MessageThread {
//   id: string;
//   other_user: {
//     id: string;
//     full_name: string;
//     avatar_url: string;
//     user_type: string;
//   };
//   last_message: string;
//   timestamp: string;
//   unread: boolean;
//   is_online: boolean;
//   last_active?: string;
// }

interface Profile {
  id: string;
  full_name: string;
  avatar_url: string | null;
  user_type: string;
}

interface Message {
  id: string;
  content: string;
  sender_id: string;
  receiver_id: string;
  created_at: string;
  is_read: boolean;
  sender: Profile | Profile[]; // Supabase might return as array
  receiver: Profile | Profile[];
}

interface MessageThread {
  id: string;
  other_user: Profile;
  last_message: string;
  timestamp: string;
  unread: boolean;
  is_online: boolean;
  last_active?: string;
}

const MessagesPage = () => {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<"all" | "unread">("all");
  const [messageThreads, setMessageThreads] = useState<MessageThread[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMessageThreads();
  }, []);

  const fetchMessageThreads = async () => {
    try {
      const {
        data: { user: authUser },
      } = await supabase.auth.getUser();

      if (!authUser) {
        router.push("/auth/login");
        return;
      }

      const { data: messages, error } = await supabase
        .from("messages")
        .select(
          `
          id,
          content,
          sender_id,
          receiver_id,
          created_at,
          is_read,
          sender:profiles!messages_sender_id_fkey(
            id,
            full_name,
            avatar_url,
            user_type
          ),
          receiver:profiles!messages_receiver_id_fkey(
            id,
            full_name,
            avatar_url,
            user_type
          )
        `
        )
        .or(`sender_id.eq.${authUser.id},receiver_id.eq.${authUser.id}`)
        .order("created_at", { ascending: false });

      if (error) throw error;

      const threadsMap = new Map<string, MessageThread>();

      messages?.forEach((message: Message) => {
        // Normalize sender/receiver shapes
        const sender = Array.isArray(message.sender)
          ? message.sender[0]
          : message.sender;
        const receiver = Array.isArray(message.receiver)
          ? message.receiver[0]
          : message.receiver;

        if (!sender || !receiver) return;

        const otherUser = message.sender_id === authUser.id ? receiver : sender;

        const threadId = `${authUser.id}_${otherUser.id}`;

        if (!threadsMap.has(threadId)) {
          threadsMap.set(threadId, {
            id: threadId,
            other_user: otherUser,
            last_message: message.content,
            timestamp: formatTimestamp(message.created_at),
            unread: !message.is_read && message.receiver_id === authUser.id,
            is_online: false,
          });
        }
      });

      setMessageThreads(Array.from(threadsMap.values()));
    } catch (error) {
      console.error("❌ Error fetching message threads:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatTimestamp = (timestamp: string) => {
    const messageDate = new Date(timestamp);
    const now = new Date();
    const diffInHours =
      (now.getTime() - messageDate.getTime()) / (1000 * 60 * 60);

    if (diffInHours < 24) {
      return messageDate.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      });
    } else if (diffInHours < 48) {
      return "Yesterday";
    } else {
      return messageDate.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
    }
  };

  const filteredThreads = messageThreads.filter((thread) => {
    const matchesSearch =
      thread.other_user.full_name
        .toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      thread.last_message.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter =
      activeFilter === "all" || (activeFilter === "unread" && thread.unread);
    return matchesSearch && matchesFilter;
  });

  const handleMessageClick = (threadId: string) => {
    const userIds = threadId.split("_");
    const conversationId = userIds[1] || userIds[0];
    router.push(`/messages/${conversationId}`);
  };

  const handleCreateMessage = () => router.push("/messages/create");
  const handleBack = () => router.back();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-500"></div>
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      <Header />
      <div className="flex flex-col h-screen lg:px-60">
        {/* Header */}
        <header className="flex items-center bg-white dark:bg-slate-800 p-4 border-b border-slate-200 dark:border-slate-700 sticky top-0 z-10">
          <div className="flex-1">
            <h1 className="text-lg font-bold text-slate-800 dark:text-slate-100">
              Messages
            </h1>
          </div>
          <button
            onClick={handleCreateMessage}
            className="flex items-center justify-center p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors mr-2"
          >
            <Plus className="text-slate-700 dark:text-slate-200 w-5 h-5" />
          </button>
          <button className="flex items-center justify-center p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
            <MoreVertical className="text-slate-700 dark:text-slate-200 w-5 h-5" />
          </button>
        </header>

        {/* Search and Filter */}
        <div className="p-4 space-y-3">
          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search messages..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
            />
          </div>

          {/* Filter Buttons */}
          <div className="flex gap-2">
            <button
              onClick={() => setActiveFilter("all")}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                activeFilter === "all"
                  ? "bg-teal-500 text-white"
                  : "bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-600"
              }`}
            >
              All
            </button>
            <button
              onClick={() => setActiveFilter("unread")}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                activeFilter === "unread"
                  ? "bg-teal-500 text-white"
                  : "bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-600"
              }`}
            >
              Unread
            </button>
          </div>
        </div>

        {/* Messages List */}
        <div className="flex-1 overflow-y-auto">
          {filteredThreads.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center p-8">
              <User className="w-16 h-16 text-slate-300 dark:text-slate-600 mb-4" />
              <h3 className="text-lg font-semibold text-slate-600 dark:text-slate-400 mb-2">
                {searchQuery ? "No messages found" : "No messages yet"}
              </h3>
              <p className="text-slate-500 dark:text-slate-500 text-sm mb-4">
                {searchQuery
                  ? "Try adjusting your search terms"
                  : "Start a conversation with your cleaner or customer"}
              </p>
              <button
                onClick={handleCreateMessage}
                className="bg-teal-500 text-white px-6 py-2 rounded-lg hover:bg-teal-600 transition-colors"
              >
                Create Message
              </button>
            </div>
          ) : (
            <div className="space-y-1 p-2">
              {filteredThreads.map((thread) => (
                <div
                  key={thread.id}
                  onClick={() => handleMessageClick(thread.id)}
                  className="flex items-center gap-3 p-3 bg-white dark:bg-slate-800 rounded-xl cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors border border-transparent hover:border-slate-200 dark:hover:border-slate-600"
                >
                  {/* Avatar with Online Indicator */}
                  <div className="relative">
                    {thread.other_user.avatar_url ? (
                      <img
                        src={thread.other_user.avatar_url}
                        alt={thread.other_user.full_name}
                        className="w-12 h-12 rounded-xl object-cover"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-xl bg-linear-to-br from-teal-100 to-emerald-100 dark:from-teal-900 dark:to-emerald-900 flex items-center justify-center">
                        <User className="w-6 h-6 text-teal-600 dark:text-teal-400" />
                      </div>
                    )}
                    {thread.is_online && (
                      <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-emerald-500 border-2 border-white dark:border-slate-800 rounded-full"></div>
                    )}
                  </div>

                  {/* Message Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <h3
                        className={`font-semibold truncate ${
                          thread.unread
                            ? "text-slate-800 dark:text-slate-100"
                            : "text-slate-700 dark:text-slate-300"
                        }`}
                      >
                        {thread.other_user.full_name}
                      </h3>
                      <span className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap ml-2">
                        {thread.timestamp}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <p
                        className={`text-sm truncate flex-1 ${
                          thread.unread
                            ? "text-slate-800 dark:text-slate-200 font-medium"
                            : "text-slate-600 dark:text-slate-400"
                        }`}
                      >
                        {thread.last_message}
                      </p>
                      {thread.unread ? (
                        <div className="w-2 h-2 bg-teal-500 rounded-full shrink-0"></div>
                      ) : (
                        <CheckCheck className="w-4 h-4 text-slate-400 shrink-0" />
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MessagesPage;
