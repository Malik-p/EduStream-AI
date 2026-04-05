import { getFirestore, collection, doc, setDoc, addDoc } from "firebase/firestore";

const db = getFirestore();

export const seedDatabase = async () => {
  console.log("🚀 Starting Database Seed...");

  try {
    // 1. Create Mock Courses
    const courses = [
      {
        title: "Mastering React & Firebase",
        instructorName: "Dr. Sarah Smith",
        instructorEmail: "teacher@test.com",
        price: 49.99,
        description: "A complete guide to building serverless apps using React 19 and Firestore.",
        category: "Web Development",
        status: "approved",
        totalEnrolled: 12,
        rating: 4.8,
        image: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800",
        createdAt: new Date().toISOString()
      },
      {
        title: "AI-Driven Digital Marketing",
        instructorName: "James Wilson",
        instructorEmail: "james@marketing.com",
        price: 29.99,
        description: "Learn how to use Gemini and ChatGPT to automate your marketing funnel.",
        category: "Digital Marketing",
        status: "approved",
        totalEnrolled: 8,
        rating: 4.5,
        image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800",
        createdAt: new Date().toISOString()
      },
      {
        title: "Advanced Data Science with Python",
        instructorName: "Dr. Sarah Smith",
        instructorEmail: "teacher@test.com",
        price: 89.99,
        description: "Deep dive into NumPy, Pandas, and Scikit-Learn for big data analysis.",
        category: "Data Science",
        status: "pending",
        totalEnrolled: 0,
        rating: 5.0,
        image: "https://images.unsplash.com/photo-1551288049-bbda48658a7d?w=800",
        createdAt: new Date().toISOString()
      }
    ];

    for (const course of courses) {
      await addDoc(collection(db, "courses"), course);
    }

    // 2. Create Mock Users (Admin, Teacher, Student)
    const users = [
      {
        email: "admin@test.com",
        name: "Super Admin",
        role: "admin",
        photoURL: "https://api.dicebear.com/7.x/avataaars/svg?seed=Admin",
        createdAt: new Date().toISOString()
      },
      {
        email: "teacher@test.com",
        name: "Dr. Sarah Smith",
        role: "teacher",
        instructorRequestStatus: "approved",
        photoURL: "https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah",
        createdAt: new Date().toISOString()
      }
    ];

    for (const user of users) {
      await setDoc(doc(db, "users", user.email), user);
    }

    // 3. Create a Mock Enrollment (For testing Student Dashboard)
    // IMPORTANT: Replace 'YOUR_USER_EMAIL' with your actual login email to see data instantly

    const myEmail = "sazfaraz779@gmail.com"
    
    await addDoc(collection(db, "enrollments"), {
      courseId: "temp_id_123",
      courseTitle: "Mastering React & Firebase",
      courseImage: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800",
      studentEmail: myEmail,
      instructorName: "Dr. Sarah Smith",
      status: "success",
      enrolledAt: new Date().toISOString()
    });

    console.log("✅ Database Seeded Successfully!");
    alert("Database Seeded! Refresh your app.");
  } catch (error) {
    console.error("❌ Seeding Error:", error);
  }
};