"use client";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Send, User, Search } from "lucide-react";
import { supabase } from "@/lib/supabase/client";

interface UserContact {
  id: string;
  full_name: string;
  avatar_url: string;
  user_type: string;
  last_interaction?: string;
}

const CreateMessagePage = () => {
  const router = useRouter();
  const [contacts, setContacts] = useState<UserContact[]>([]);
  const [filteredContacts, setFilteredContacts] = useState<UserContact[]>([]);
  const [selectedContact, setSelectedContact] = useState<UserContact | null>(
    null
  );
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    fetchContacts();
  }, []);

  useEffect(() => {
    if (searchQuery) {
      const filtered = contacts.filter((contact) =>
        contact.full_name.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredContacts(filtered);
    } else {
      setFilteredContacts(contacts);
    }
  }, [searchQuery, contacts]);

  const fetchContacts = async () => {
    try {
      const {
        data: { user: authUser },
      } = await supabase.auth.getUser();
      if (!authUser) {
        router.push("/auth/login");
        return;
      }

      // Get users that the current user has interacted with (via bookings or messages)
      const { data: bookingsData } = await supabase
        .from("bookings")
        .select("cleaner_id, customer_id")
        .or(`cleaner_id.eq.${authUser.id},customer_id.eq.${authUser.id}`);

      // Get unique user IDs from bookings
      const bookingUserIds = new Set();
      bookingsData?.forEach((booking) => {
        if (booking.cleaner_id !== authUser.id)
          bookingUserIds.add(booking.cleaner_id);
        if (booking.customer_id !== authUser.id)
          bookingUserIds.add(booking.customer_id);
      });

      // Get users from messages
      const { data: messagesData } = await supabase
        .from("messages")
        .select("sender_id, receiver_id")
        .or(`sender_id.eq.${authUser.id},receiver_id.eq.${authUser.id}`);

      // Add message user IDs
      messagesData?.forEach((message) => {
        if (message.sender_id !== authUser.id)
          bookingUserIds.add(message.sender_id);
        if (message.receiver_id !== authUser.id)
          bookingUserIds.add(message.receiver_id);
      });

      // Fetch user details
      if (bookingUserIds.size > 0) {
        const { data: usersData, error } = await supabase
          .from("profiles")
          .select("id, full_name, avatar_url, user_type")
          .in("id", Array.from(bookingUserIds));

        if (error) throw error;
        setContacts(usersData || []);
        setFilteredContacts(usersData || []);
      }
    } catch (error) {
      console.error("Error fetching contacts:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async () => {
    if (!selectedContact) {
      alert("Please select a recipient");
      return;
    }

    if (!message.trim()) {
      alert("Please enter a message");
      return;
    }

    setSending(true);
    try {
      const {
        data: { user: authUser },
      } = await supabase.auth.getUser();
      if (!authUser) {
        router.push("/auth/login");
        return;
      }

      // Create message
      const { error } = await supabase.from("messages").insert({
        sender_id: authUser.id,
        receiver_id: selectedContact.id,
        content: message.trim(),
        is_read: false,
      });

      if (error) throw error;

      // Show success confirmation
      alert("Message sent successfully!");
      router.back();
    } catch (error) {
      console.error("Error sending message:", error);
      alert("Failed to send message. Please try again.");
    } finally {
      setSending(false);
    }
  };

  const handleBack = () => {
    router.back();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      <div className="relative flex h-auto min-h-screen w-full flex-col">
        {/* Header */}
        <header className="flex items-center bg-white dark:bg-slate-800 p-4 pb-2 justify-between sticky top-0 z-10 border-b border-slate-200 dark:border-slate-700">
          <div className="flex size-12 shrink-0 items-center justify-start">
            <button
              onClick={handleBack}
              className="flex items-center justify-center p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
            >
              <ArrowLeft className="text-slate-700 dark:text-slate-200 w-6 h-6" />
            </button>
          </div>
          <h1 className="text-lg font-bold text-slate-800 dark:text-slate-100 flex-1 text-center">
            New Message
          </h1>
          <div className="flex w-12 items-center justify-end">
            <div className="w-6 h-6"></div>
          </div>
        </header>

        <div className="flex-1 p-4">
          {/* Contact Selection */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-sm border border-slate-200 dark:border-slate-700 mb-4">
            <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-3">
              Select Recipient
            </h3>

            {/* Search */}
            <div className="relative mb-3">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search contacts..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              />
            </div>

            {/* Contacts List */}
            <div className="max-h-60 overflow-y-auto">
              {filteredContacts.length === 0 ? (
                <div className="text-center py-4">
                  <User className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
                  <p className="text-slate-500 dark:text-slate-400 text-sm">
                    {searchQuery
                      ? "No contacts found"
                      : "No contacts available"}
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {filteredContacts.map((contact) => (
                    <button
                      key={contact.id}
                      onClick={() => setSelectedContact(contact)}
                      className={`w-full flex items-center gap-3 p-3 rounded-xl border-2 transition-all ${
                        selectedContact?.id === contact.id
                          ? "border-teal-500 bg-teal-50 dark:bg-teal-900/20"
                          : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-600"
                      }`}
                    >
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-teal-100 to-emerald-100 dark:from-teal-900 dark:to-emerald-900 flex items-center justify-center">
                        {contact.avatar_url ? (
                          <img
                            src={contact.avatar_url}
                            alt={contact.full_name}
                            className="w-10 h-10 rounded-full object-cover"
                          />
                        ) : (
                          <User className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                        )}
                      </div>
                      <div className="flex-1 text-left">
                        <p className="font-semibold text-slate-800 dark:text-slate-100">
                          {contact.full_name}
                        </p>
                        <p className="text-sm text-slate-600 dark:text-slate-400 capitalize">
                          {contact.user_type}
                        </p>
                      </div>
                      {selectedContact?.id === contact.id && (
                        <div className="w-2 h-2 bg-teal-500 rounded-full"></div>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Message Input */}
          {selectedContact && (
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-sm border border-slate-200 dark:border-slate-700">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-teal-100 to-emerald-100 dark:from-teal-900 dark:to-emerald-900 flex items-center justify-center">
                  {selectedContact.avatar_url ? (
                    <img
                      src={selectedContact.avatar_url}
                      alt={selectedContact.full_name}
                      className="w-8 h-8 rounded-full object-cover"
                    />
                  ) : (
                    <User className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                  )}
                </div>
                <div>
                  <p className="font-semibold text-slate-800 dark:text-slate-100">
                    To: {selectedContact.full_name}
                  </p>
                  <p className="text-sm text-slate-600 dark:text-slate-400 capitalize">
                    {selectedContact.user_type}
                  </p>
                </div>
              </div>

              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">
                Your Message
              </label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Type your message here..."
                rows={6}
                className="w-full p-3 border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent resize-none"
              />

              <button
                onClick={handleSendMessage}
                disabled={sending || !message.trim()}
                className="w-full mt-4 bg-gradient-to-r from-teal-500 to-emerald-500 text-white font-semibold py-3 px-4 rounded-xl text-base h-12 flex items-center justify-center hover:from-teal-600 hover:to-emerald-600 transition-all shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {sending ? (
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
                ) : (
                  <>
                    <Send className="w-4 h-4 mr-2" />
                    Send Message
                  </>
                )}
              </button>
            </div>
          )}

          {/* Message Tips */}
          {!selectedContact && (
            <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-200 dark:border-blue-800">
              <h4 className="text-sm font-semibold text-blue-800 dark:text-blue-300 mb-2">
                💡 Getting Started
              </h4>
              <ul className="text-xs text-blue-700 dark:text-blue-400 space-y-1">
                <li>• Select a recipient from your contacts list</li>
                <li>
                  • You can only message users you've interacted with before
                </li>
                <li>
                  • Use messages to discuss bookings, ask questions, or provide
                  updates
                </li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CreateMessagePage;
