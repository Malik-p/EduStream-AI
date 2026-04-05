import { FaFacebookF, FaGithub, FaLinkedinIn, FaTwitter } from "react-icons/fa";
import { Link } from "react-router"; // Import Link

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-white py-16 px-6">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12">
        {/* About */}
        <div>
          <h2 className="text-xl font-bold mb-5 text-indigo-400">EduStream AI</h2>
          <p className="text-sm text-gray-400 leading-relaxed">
            Empowering the next generation of creators through AI-driven learning. 
            Upskill in tech, design, and freelancing with expert-led mentorship.
          </p>
        </div>

        {/* Quick Links - Swapped <a> for <Link> */}
        <div>
          <h2 className="text-xl font-semibold mb-5">Quick Links</h2>
          <ul className="space-y-3 text-sm text-gray-400">
            <li><Link to="/about" className="hover:text-indigo-400 transition-colors">About Us</Link></li>
            <li><Link to="/courses" className="hover:text-indigo-400 transition-colors">All Courses</Link></li>
            <li><Link to="/become-teacher" className="hover:text-indigo-400 transition-colors">Teach on EduStream</Link></li>
            <li><Link to="/faq" className="hover:text-indigo-400 transition-colors">Help & FAQ</Link></li>
          </ul>
        </div>

        {/* Categories */}
        <div>
          <h2 className="text-xl font-semibold mb-5">Top Categories</h2>
          <ul className="space-y-3 text-sm text-gray-400">
            <li><Link to="/courses" className="hover:text-indigo-400 transition-colors">Web Development</Link></li>
            <li><Link to="/courses" className="hover:text-indigo-400 transition-colors">Graphic Design</Link></li>
            <li><Link to="/courses" className="hover:text-indigo-400 transition-colors">Digital Marketing</Link></li>
            <li><Link to="/courses" className="hover:text-indigo-400 transition-colors">UI/UX Design</Link></li>
          </ul>
        </div>

        {/* Social Media */}
        <div>
          <h2 className="text-xl font-semibold mb-5">Connect</h2>
          <div className="flex space-x-5">
            <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="bg-gray-800 p-3 rounded-full hover:bg-indigo-600 transition-all">
              <FaFacebookF />
            </a>
            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="bg-gray-800 p-3 rounded-full hover:bg-indigo-400 transition-all">
              <FaTwitter />
            </a>
            <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="bg-gray-800 p-3 rounded-full hover:bg-blue-600 transition-all">
              <FaLinkedinIn />
            </a>
            <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="bg-gray-800 p-3 rounded-full hover:bg-gray-700 transition-all">
              <FaGithub />
            </a>
          </div>
        </div>
      </div>

      <div className="mt-16 border-t border-gray-800 pt-8 text-center text-gray-500 text-xs tracking-widest uppercase">
        &copy; {new Date().getFullYear()} EduStream AI. Built with ❤️ for Learners.
      </div>
    </footer>
  );
}