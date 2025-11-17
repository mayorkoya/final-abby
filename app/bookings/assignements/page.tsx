// app/assignments/page.tsx
import JobCard from "@/components/JobCard";

// Sample data - replace with your actual data source
const sampleJobs = [
  {
    id: "1",
    title: "Office Deep Clean",
    client: "Tech Corp Inc.",
    address: "123 Business Ave, Suite 500, New York, NY 10001",
    date: "2024-01-15",
    time: "09:00 AM",
    duration: "3 hours",
    instructions:
      "Focus on conference rooms and kitchen area. Use eco-friendly cleaning products only.",
    // Replace with your image path
    priority: "high",
    status: "scheduled",
  },
  {
    id: "2",
    title: "Residential Cleaning",
    client: "Smith Family",
    address: "456 Residential St, Apartment 2B, Brooklyn, NY 11201",
    date: "2024-01-16",
    time: "02:00 PM",
    duration: "2 hours",
    instructions:
      "Pet-friendly home. Extra attention to hardwood floors. No chemicals in nursery.",
    // Replace with your image path
    priority: "medium",
    status: "scheduled",
  },
  {
    id: "3",
    title: "Post-Construction Cleanup",
    client: "BuildRight Construction",
    address: "789 Construction Lane, Queens, NY 11355",
    date: "2024-01-17",
    time: "08:00 AM",
    duration: "5 hours",
    instructions:
      "Remove construction dust from all surfaces. Window cleaning included. Industrial vacuum required.",
    // Replace with your image path
    status: "scheduled",
  },
  {
    id: "4",
    title: "Post-Construction Cleanup",
    client: "BuildRight Construction",
    address: "789 Construction Lane, Queens, NY 11355",
    date: "2024-01-17",
    time: "08:00 AM",
    duration: "5 hours",
    instructions:
      "Remove construction dust from all surfaces. Window cleaning included. Industrial vacuum required.",
    // Replace with your image path
    status: "scheduled",
  },
  {
    id: "5",
    title: "Post-Construction Cleanup",
    client: "BuildRight Construction",
    address: "789 Construction Lane, Queens, NY 11355",
    date: "2024-01-17",
    time: "08:00 AM",
    duration: "5 hours",
    instructions:
      "Remove construction dust from all surfaces. Window cleaning included. Industrial vacuum required.",
    // Replace with your image path
    status: "scheduled",
  },
];

export default function AssignmentsPage() {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Upcoming Assignments
          </h1>
          <p className="text-gray-600">Here are your scheduled cleaning jobs</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sampleJobs.map((job) => (
            <JobCard key={job.id} job={sampleJobs} />
          ))}
        </div>

        {sampleJobs.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-400 text-6xl mb-4">🏠</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              No upcoming assignments
            </h3>
            <p className="text-gray-600">
              You're all caught up! New jobs will appear here when assigned.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
