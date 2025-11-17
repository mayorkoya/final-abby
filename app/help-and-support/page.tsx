export default function HelpSupport() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center px-4 py-10">
      <div className="w-full max-w-3xl">
        <h1 className="text-3xl font-bold text-gray-900 mb-6 text-center">
          Help & Support
        </h1>

        <div className="grid gap-6">
          <section className="bg-white shadow-sm rounded-2xl p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-2">
              About Abby's Sparkle
            </h2>
            <p className="text-gray-600">
              Abby's Sparkle connects customers with trusted, pre‑screened
              cleaners for home cleaning, deep cleaning, move‑out services, and
              more. We're here to ensure a smooth, reliable, and delightful
              experience every time.
            </p>
          </section>

          <section className="bg-white shadow-sm rounded-2xl p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-3">FAQs</h2>
            <div className="space-y-4">
              <div>
                <p className="font-medium text-gray-800">
                  How do I book a cleaner?
                </p>
                <p className="text-gray-600 text-sm mt-1">
                  Simply create an account, enter your home details, and choose
                  a cleaner from our trusted list. Booking takes less than 2
                  minutes.
                </p>
              </div>
              <div>
                <p className="font-medium text-gray-800">
                  What happens if I need to reschedule?
                </p>
                <p className="text-gray-600 text-sm mt-1">
                  You can reschedule at any time from the booking details page.
                  Cleaners must be notified at least 12 hours before the
                  appointment.
                </p>
              </div>
              <div>
                <p className="font-medium text-gray-800">
                  Are the cleaners background‑checked?
                </p>
                <p className="text-gray-600 text-sm mt-1">
                  Yes. Every cleaner on Abby's Sparkle goes through a
                  verification and identity screening process.
                </p>
              </div>
            </div>
          </section>

          <section className="bg-white shadow-sm rounded-2xl p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-3">
              Contact Us
            </h2>
            <p className="text-gray-600 mb-4">
              If you need help with your account, bookings, or payments, reach
              out anytime.
            </p>
            <div className="space-y-2 text-gray-700">
              <p>
                <span className="font-medium">Email:</span>{" "}
                support@abbyssparkle.com
              </p>
              <p>
                <span className="font-medium">Phone:</span> +1 (800) 555‑0199
              </p>
              <p>
                <span className="font-medium">Live Chat:</span> Available inside
                the app Mon–Fri, 9am–6pm
              </p>
            </div>
          </section>

          <section className="bg-white shadow-sm rounded-2xl p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-3">
              Safety & Trust
            </h2>
            <p className="text-gray-600">
              Your safety is our priority. Payments are secured, cleaners are
              vetted, and all communication happens securely within Abby's
              Sparkle.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
