"use client";
import React, { useState, useRef, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  MoreVertical,
  Phone,
  Video,
  Info,
  Send,
  Image,
  Smile,
  Paperclip,
  User,
} from "lucide-react";
import { supabase } from "@/lib/supabase/client";

interface Message {
  id: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  created_at: string;
  is_read: boolean;
  sender?: {
    full_name: string;
    avatar_url: string;
  } | null;
}

interface ConversationUser {
  id: string;
  full_name: string;
  avatar_url: string;
  user_type: string;
  is_online: boolean;
  last_active?: string;
}

const MessageThreadPage = () => {
  const params = useParams();
  const router = useRouter();
  const conversationId = params.id as string;
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [newMessage, setNewMessage] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [conversationUser, setConversationUser] =
    useState<ConversationUser | null>(null);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    initializeConversation();
  }, [conversationId]);

  const initializeConversation = async () => {
    try {
      const {
        data: { user: authUser },
      } = await supabase.auth.getUser();
      if (!authUser) {
        router.push("/auth/login");
        return;
      }

      setCurrentUser(authUser);

      // Fetch conversation user details
      const { data: userData, error: userError } = await supabase
        .from("profiles")
        .select("id, full_name, avatar_url, user_type")
        .eq("id", conversationId)
        .single();

      if (userError) throw userError;

      setConversationUser({
        ...userData,
        is_online: false, // You can implement real online status later
        last_active: "recently",
      });

      // Fetch messages for this conversation
      await fetchMessages(authUser.id);

      // Set up real-time subscription for new messages
      const subscription = supabase
        .channel("messages")
        .on(
          "postgres_changes",
          {
            event: "INSERT",
            schema: "public",
            table: "messages",
            filter: `or(sender_id.eq.${authUser.id},receiver_id.eq.${authUser.id})`,
          },
          async (payload) => {
            const newMessage = payload.new as Message;
            // Only add if it's relevant to this conversation
            if (
              (newMessage.sender_id === authUser.id &&
                newMessage.receiver_id === conversationId) ||
              (newMessage.sender_id === conversationId &&
                newMessage.receiver_id === authUser.id)
            ) {
              // Fetch sender details for the new message
              const { data: sender } = await supabase
                .from("profiles")
                .select("full_name, avatar_url")
                .eq("id", newMessage.sender_id)
                .single();

              setMessages((prev) => [...prev, { ...newMessage, sender }]);
            }
          }
        )
        .subscribe();

      return () => {
        subscription.unsubscribe();
      };
    } catch (error) {
      console.error("Error initializing conversation:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async (currentUserId: string) => {
    try {
      const { data: messagesData, error } = await supabase
        .from("messages")
        .select(
          `
          *,
          sender:profiles!messages_sender_id_fkey(
            full_name,
            avatar_url
          )
        `
        )
        .or(
          `and(sender_id.eq.${currentUserId},receiver_id.eq.${conversationId}),and(sender_id.eq.${conversationId},receiver_id.eq.${currentUserId})`
        )
        .order("created_at", { ascending: true });

      if (error) throw error;

      setMessages(messagesData || []);

      // Mark messages as read
      await markMessagesAsRead(currentUserId);
    } catch (error) {
      console.error("Error fetching messages:", error);
    }
  };

  const markMessagesAsRead = async (currentUserId: string) => {
    try {
      await supabase
        .from("messages")
        .update({ is_read: true })
        .eq("receiver_id", currentUserId)
        .eq("is_read", false);
    } catch (error) {
      console.error("Error marking messages as read:", error);
    }
  };

  useEffect(() => {
    // Scroll to bottom when messages change
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !currentUser) return;

    setSending(true);
    try {
      const { data: newMessageData, error } = await supabase
        .from("messages")
        .insert({
          sender_id: currentUser.id,
          receiver_id: conversationId,
          content: newMessage.trim(),
          is_read: false,
        })
        .select(
          `
          *,
          sender:profiles!messages_sender_id_fkey(
            full_name,
            avatar_url
          )
        `
        )
        .single();

      if (error) throw error;

      setMessages((prev) => [...prev, newMessageData]);
      setNewMessage("");
    } catch (error) {
      console.error("Error sending message:", error);
      alert("Failed to send message. Please try again.");
    } finally {
      setSending(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleBack = () => {
    router.back();
  };

  const formatMessageTime = (timestamp: string) => {
    const messageDate = new Date(timestamp);
    const now = new Date();
    const diffInHours =
      (now.getTime() - messageDate.getTime()) / (1000 * 60 * 60);

    if (diffInHours < 24) {
      return messageDate.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
    } else if (diffInHours < 48) {
      return "Yesterday";
    } else {
      return messageDate.toLocaleDateString([], {
        month: "short",
        day: "numeric",
      });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-500"></div>
      </div>
    );
  }

  if (!conversationUser) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-2">
            Conversation Not Found
          </h2>
          <button
            onClick={handleBack}
            className="bg-teal-500 text-white px-6 py-2 rounded-lg hover:bg-teal-600 transition-colors"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex flex-col lg:px-60 lg:pb-10">
      {/* Header */}
      <header className="flex items-center bg-white dark:bg-slate-800 p-4 border-b border-slate-200 dark:border-slate-700 sticky top-0 z-10">
        <button
          onClick={handleBack}
          className="flex items-center justify-center p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors mr-2"
        >
          <ArrowLeft className="text-slate-700 dark:text-slate-200 w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 flex-1">
          <div className="relative">
            {conversationUser.avatar_url ? (
              <img
                src={conversationUser.avatar_url}
                alt={conversationUser.full_name}
                className="w-10 h-10 rounded-xl object-cover"
              />
            ) : (
              <div className="w-10 h-10 rounded-xl bg-linear-to-br from-teal-100 to-emerald-100 dark:from-teal-900 dark:to-emerald-900 flex items-center justify-center">
                <User className="w-5 h-5 text-teal-600 dark:text-teal-400" />
              </div>
            )}
            {conversationUser.is_online && (
              <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-emerald-500 border-2 border-white dark:border-slate-800 rounded-full"></div>
            )}
          </div>
          <div className="flex-1">
            <h2 className="font-semibold text-slate-800 dark:text-slate-100">
              {conversationUser.full_name}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 capitalize">
              {conversationUser.user_type} •{" "}
              {conversationUser.is_online
                ? "Online"
                : `Last active ${conversationUser.last_active}`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button className="flex items-center justify-center p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
            <Phone className="text-slate-700 dark:text-slate-200 w-5 h-5" />
          </button>
          <button className="flex items-center justify-center p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
            <Video className="text-slate-700 dark:text-slate-200 w-5 h-5" />
          </button>
          <button className="flex items-center justify-center p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
            <Info className="text-slate-700 dark:text-slate-200 w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center py-8">
            <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mb-4">
              <User className="w-8 h-8 text-slate-400" />
            </div>
            <h3 className="text-lg font-semibold text-slate-600 dark:text-slate-400 mb-2">
              No messages yet
            </h3>
            <p className="text-slate-500 dark:text-slate-500 text-sm">
              Start a conversation with {conversationUser.full_name}
            </p>
          </div>
        ) : (
          messages.map((message) => {
            const isUser = message.sender_id === currentUser?.id;
            return (
              <div
                key={message.id}
                className={`flex ${isUser ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl ${
                    isUser
                      ? "bg-linear-to-r from-teal-500 to-emerald-500 text-white rounded-br-none"
                      : "bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-bl-none border border-slate-200 dark:border-slate-700"
                  }`}
                >
                  <p className="text-sm whitespace-pre-wrap">
                    {message.content}
                  </p>
                  <p
                    className={`text-xs mt-1 ${
                      isUser
                        ? "text-teal-100"
                        : "text-slate-500 dark:text-slate-400"
                    }`}
                  >
                    {formatMessageTime(message.created_at)}
                  </p>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input */}
      <div className="p-4 border-t border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
        <div className="flex items-center gap-2">
          <button className="flex items-center justify-center p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
            <Paperclip className="text-slate-500 dark:text-slate-400 w-5 h-5" />
          </button>
          <button className="flex items-center justify-center p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
            <Image className="text-slate-500 dark:text-slate-400 w-5 h-5" />
          </button>

          <div className="flex-1 relative">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type a message..."
              className="w-full px-4 py-3 bg-slate-100 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-slate-800 dark:text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              disabled={sending}
            />
            <button className="absolute right-2 top-1/2 transform -translate-y-1/2 p-1">
              <Smile className="text-slate-500 dark:text-slate-400 w-5 h-5" />
            </button>
          </div>

          <button
            onClick={handleSendMessage}
            disabled={!newMessage.trim() || sending}
            className={`flex items-center justify-center p-3 rounded-xl transition-all ${
              newMessage.trim() && !sending
                ? "bg-linear-to-r from-teal-500 to-emerald-500 text-white hover:from-teal-600 hover:to-emerald-600"
                : "bg-slate-200 dark:bg-slate-700 text-slate-400 cursor-not-allowed"
            }`}
          >
            {sending ? (
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
            ) : (
              <Send className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default MessageThreadPage;
