import teamImage from "../assets/images/banner.jpg";
import learningImage from "../assets/images/c2a.jpg";
import contactImage from "../assets/images/teacher.jpg";
import HeadTag from "../components/common/HeadTag";

export default function About() {
  return (
    <div className="bg-white">
      <HeadTag title="EduStream AI | About Our Mission" />

      {/* Hero Section with a modern gradient and overlay */}
      <section className="relative bg-gray-900 text-white py-32 px-6 overflow-hidden">
        <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]"></div>
        <div className="relative z-10 text-center max-w-4xl mx-auto">
          <h1 className="text-5xl md:text-7xl font-black mb-6 tracking-tighter">
            About <span className="text-indigo-500">Mentor</span>
          </h1>
          <p className="text-lg md:text-xl text-gray-300 leading-relaxed drop-shadow-md">
            Empowering learners worldwide to achieve their dreams with flexible,
            interactive, and high-quality online courses. Mentor is your trusted
            platform to grow, learn, and succeed in the digital age.
          </p>
        </div>
      </section>

      <div className="space-y-32 py-20">
        
        {/* Who We Are - Reversed layout feel */}
        <section className="max-w-7xl mx-auto px-6 md:flex md:items-center md:gap-16">
          <div className="md:w-1/2 group">
            <div className="relative">
                <div className="absolute -inset-1 bg-gradient-to-r from-indigo-600 to-blue-500 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-1000"></div>
                <img
                  src={teamImage}
                  alt="Our Team"
                  className="relative rounded-2xl shadow-2xl w-full object-cover h-[400px]"
                />
            </div>
          </div>
          <div className="md:w-1/2 mt-12 md:mt-0">
            <span className="text-indigo-600 font-bold uppercase tracking-widest text-sm">Our Identity</span>
            <h2 className="text-4xl font-black mt-2 mb-6 text-gray-800">
              Who We Are
            </h2>
            <p className="text-gray-600 text-lg leading-relaxed mb-6">
              Mentor is a forward-thinking online learning platform designed for
              learners of all backgrounds. We are a team of passionate educators,
              developers, and learning specialists committed to bridging the gap
              between knowledge and practical skills.
            </p>
            <p className="text-gray-600 text-lg leading-relaxed">
              With years of experience in both traditional education and modern
              technology, our team ensures that every course is carefully crafted
              to deliver real-world value and interactive engagement.
            </p>
          </div>
        </section>

        {/* What We Do - Alternating Background */}
        <section className="bg-gray-50 py-24 px-6 border-y border-gray-100">
          <div className="max-w-7xl mx-auto md:flex md:flex-row-reverse md:gap-16 md:items-center">
            <div className="md:w-1/2">
                <img
                  src={learningImage}
                  alt="Learning Ecosystem"
                  className="rounded-2xl shadow-2xl w-full object-cover h-[400px]"
                />
            </div>
            <div className="md:w-1/2 mt-12 md:mt-0">
              <span className="text-indigo-600 font-bold uppercase tracking-widest text-sm">Our Ecosystem</span>
              <h2 className="text-4xl font-black mt-2 mb-6 text-gray-800">
                What We Do
              </h2>
              <p className="text-gray-600 text-lg leading-relaxed mb-6">
                We offer a comprehensive learning ecosystem where
                students, teachers, and administrators can seamlessly interact.
                From enrolling in courses to tracking progress and receiving certifications, 
                everything is designed to enhance the learning journey.
              </p>
              <div className="grid grid-cols-2 gap-4 pt-4">
                  <div className="p-4 bg-white rounded-xl shadow-sm border border-gray-100">
                      <p className="font-bold text-gray-800">Interactive Classes</p>
                      <p className="text-sm text-gray-500">Live & recorded sessions</p>
                  </div>
                  <div className="p-4 bg-white rounded-xl shadow-sm border border-gray-100">
                      <p className="font-bold text-gray-800">Skill Tracking</p>
                      <p className="text-sm text-gray-500">Real-time progress bars</p>
                  </div>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works - Cards with icons/numbers */}
        <section className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-black text-gray-800">How Mentor Works</h2>
            <p className="text-gray-500 mt-2">Three simple steps to your new career</p>
          </div>
          <div className="grid md:grid-cols-3 gap-10">
            <AboutCard 
              number="01" 
              title="Sign Up & Explore" 
              desc="Create your free account and browse through our diverse library of AI-powered and traditional courses." 
            />
            <AboutCard 
              number="02" 
              title="Enroll & Learn" 
              desc="Engage with high-quality lessons, complete peer-reviewed assignments, and participate in discussions." 
            />
            <AboutCard 
              number="03" 
              title="Get Certified" 
              desc="Successfully complete your track and receive an industry-recognized certificate to showcase your skills." 
            />
          </div>
        </section>

        {/* Contact Section - Dark/Contrast */}
        <section className="max-w-7xl mx-auto px-6 mb-20">
            <div className="bg-gray-900 rounded-[3rem] p-8 md:p-16 flex flex-col md:flex-row items-center gap-12 text-white overflow-hidden relative">
                <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600/20 blur-[100px] rounded-full"></div>
                <div className="md:w-1/2 relative z-10">
                    <img
                    src={contactImage}
                    alt="Contact Mentor"
                    className="rounded-3xl shadow-2xl w-full h-[450px] object-cover"
                    />
                </div>
                <div className="md:w-1/2 relative z-10">
                    <h2 className="text-4xl font-black mb-6">Contact Us</h2>
                    <p className="text-gray-400 text-lg mb-8">
                    Have questions or feedback? Our team is committed to assisting 
                    you promptly to ensure your learning journey is rewarding.
                    </p>
                    <div className="space-y-4">
                        <ContactInfo label="Email" value="support@mentor.com" />
                        <ContactInfo label="Phone" value="+880 123 456 789" />
                        <ContactInfo label="Hours" value="9AM - 6PM (GMT+6)" />
                    </div>
                </div>
            </div>
        </section>
      </div>
    </div>
  );
}

const AboutCard = ({ number, title, desc }) => (
  <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 group">
    <span className="text-5xl font-black text-gray-100 group-hover:text-indigo-50 transition-colors">{number}</span>
    <h3 className="font-bold text-xl mt-4 mb-2 text-gray-800 group-hover:text-indigo-600 transition-colors">
      {title}
    </h3>
    <p className="text-gray-500 leading-relaxed">
      {desc}
    </p>
  </div>
);

const ContactInfo = ({ label, value }) => (
    <div className="flex flex-col">
        <span className="text-[10px] font-black uppercase text-indigo-500 tracking-widest">{label}</span>
        <span className="text-xl font-medium">{value}</span>
    </div>
)