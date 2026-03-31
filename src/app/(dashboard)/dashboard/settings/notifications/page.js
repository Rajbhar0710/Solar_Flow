export default function NotificationsPage() {
  return (
    <div>
      <h2 className="text-xl font-bold text-gray-900 mb-4">Notification Settings</h2>
      <p className="text-gray-600 mb-6">Configure email alerts and project notifications</p>
      
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between py-3">
            <div>
              <h3 className="font-medium text-gray-900">Email Notifications</h3>
              <p className="text-sm text-gray-500">Receive pipeline updates via email</p>
            </div>
            <div className="w-10 h-6 bg-gray-200 rounded-full"></div>
          </div>
          <div className="flex items-center justify-between py-3">
            <div>
              <h3 className="font-medium text-gray-900">Push Notifications</h3>
              <p className="text-sm text-gray-500">Get real-time browser notifications</p>
            </div>
            <div className="w-10 h-6 bg-primary-600 rounded-full"></div>
          </div>
        </div>
      </div>
    </div>
  );
}