import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import { 
  getFirestore, 
  collection, 
  getDocs, 
  doc, 
  updateDoc, 
  query, 
  where 
} from "firebase/firestore"; 
import LoaderSpinner from "../../components/common/LoaderSpinner";
import useAuth from "../../hooks/useAuth";

const db = getFirestore();

// Renamed to ManageUsers
export default function ManageUsers() {
  const [search, setSearch] = useState("");
  const queryClient = useQueryClient();
  const { user: currentUser } = useAuth();

  // 1. Fetch Users - queryKey updated to 'admin-manage-users'
  const { data: users = [], isLoading } = useQuery({
    queryKey: ["admin-manage-users", search],
    queryFn: async () => {
      let q = collection(db, "users");

      // Firestore exact email search
      if (search) {
        q = query(collection(db, "users"), where("email", "==", search));
      }

      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({
        _id: doc.id, 
        ...doc.data()
      }));
    },
    enabled: !!currentUser,
  });

  // 2. Promotion Mutation
  const makeAdmin = useMutation({
    mutationFn: async (id) => {
      const userRef = doc(db, "users", id);
      return await updateDoc(userRef, { role: "admin" });
    },
    onSuccess: () => {
      toast.success("User promoted to system administrator");
      queryClient.invalidateQueries(["admin-manage-users"]);
    },
    onError: () => toast.error("Promotion failed."),
  });

  const handleSearch = (e) => {
    e.preventDefault();
    const text = e.target.search.value.trim();
    setSearch(text);
  };

  const handleMakeAdmin = (id) => {
    Swal.fire({
      title: "Promote to Admin?",
      text: "This user will have full access to manage courses and teachers.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#4f46e5",
      confirmButtonText: "Confirm Promotion",
    }).then((result) => {
      if (result.isConfirmed) {
        makeAdmin.mutate(id);
      }
    });
  };

  if (isLoading) return <LoaderSpinner />;

  return (
    <div className="p-6 bg-white rounded-2xl shadow-sm border border-gray-100">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h2 className="text-2xl font-black text-gray-800 tracking-tight">User Directory</h2>
          <p className="text-sm text-gray-400">Manage permissions and system roles</p>
        </div>

        <form onSubmit={handleSearch} className="flex items-center gap-2">
          <div className="relative">
            <input
              name="search"
              type="text"
              placeholder="Search by exact email"
              className="input input-bordered w-full md:w-72 bg-gray-50 focus:bg-white transition-all"
            />
          </div>
          <button className="btn btn-primary shadow-lg shadow-indigo-100" type="submit">
            Search
          </button>
          {search && (
            <button 
              type="button" 
              onClick={() => setSearch("")} 
              className="btn btn-ghost btn-sm"
            >
              Clear
            </button>
          )}
        </form>
      </div>

      <div className="overflow-x-auto">
        <table className="table w-full min-w-[1000px]">
          <thead className="bg-gray-50/50">
            <tr className="text-gray-500 uppercase text-xs">
              <th>Profile</th>
              <th>Full Name</th>
              <th>Email Address</th>
              <th>Current Role</th>
              <th className="text-right">Administrative Action</th>
            </tr>
          </thead>
          <tbody>
            {users.length > 0 ? (
              users.map((user) => (
                <tr key={user._id} className="hover:bg-gray-50/50 transition-colors">
                  <td>
                    <div className="avatar">
                      <div className="w-10 h-10 rounded-full ring ring-indigo-50 ring-offset-base-100 ring-offset-2">
                        <img
                          src={user.photoURL || "https://img.daisyui.com/images/profile/demo/batperson@192.webp"}
                          alt={user.displayName}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="font-bold text-gray-700">{user.displayName || user.name || "Unknown"}</td>
                  <td className="text-gray-500">{user.email}</td>
                  <td>
                    <span
                      className={`badge py-3 px-4 font-bold text-[10px] uppercase tracking-wider ${
                        user.role === "admin" ? "badge-success text-white" :
                        user.role === "teacher" ? "badge-error text-white" :
                        "badge-warning"
                      }`}
                    >
                      {user.role || "student"}
                    </span>
                  </td>
                  <td className="text-right">
                    <button
                      className="btn btn-sm btn-outline btn-primary"
                      onClick={() => handleMakeAdmin(user._id)}
                      disabled={user.role === "admin" || makeAdmin.isPending}
                    >
                      {user.role === "admin" ? "Already Admin" : "Make Admin"}
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="text-center py-20 text-gray-400">
                  No users found matching "{search}"
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      
      <div className="mt-6 flex justify-center">
         <div className="badge badge-ghost p-4 font-medium text-gray-400">
           Total Records in View: {users.length}
         </div>
      </div>
    </div>
  );
}