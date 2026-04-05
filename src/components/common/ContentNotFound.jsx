import { FaInbox } from "react-icons/fa";

export default function ContentNotFound({ title = "Content Not Found" }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 px-5 text-center animate-fadeIn">
      {/* Visual Icon to make it look like a real 'Empty State' */}
      <div className="bg-gray-100 p-6 rounded-full mb-4">
        <FaInbox className="text-5xl text-gray-300" />
      </div>
      
      <h3 className="text-2xl font-bold text-gray-700">{title}</h3>
      <p className="text-gray-500 mt-2 max-w-xs mx-auto">
        We couldn't find any data matching this section. Try adding some content from the dashboard!
      </p>
    </div>
  );
}