export default function SecurityPage() {
  return (
    <div>
      <h2 className="text-xl font-bold text-gray-900 mb-4">Security Settings</h2>
      <p className="text-gray-600 mb-6">Authentication and session preferences</p>
      
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between py-3">
            <div>
              <h3 className="font-medium text-gray-900">Two-Factor Authentication</h3>
              <p className="text-sm text-gray-500">Add an extra layer of security</p>
            </div>
            <div className="w-10 h-6 bg-gray-200 rounded-full"></div>
          </div>
          <div className="flex items-center justify-between py-3">
            <div>
              <h3 className="font-medium text-gray-900">Session Timeout</h3>
              <p className="text-sm text-gray-500">Auto-logout after inactivity</p>
            </div>
            <select className="px-3 py-1 border border-gray-300 rounded-lg">
              <option>30 minutes</option>
              <option>1 hour</option>
              <option>4 hours</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}