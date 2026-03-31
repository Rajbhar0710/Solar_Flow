'use client';

export default function ManageUsersLayout({ children }) {
  return (
    <div>
      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-900">Manage Users</h2>
        <p className="text-sm text-gray-500 mt-1">View, create and manage user accounts</p>
      </div>

      {children}
    </div>
  );
}