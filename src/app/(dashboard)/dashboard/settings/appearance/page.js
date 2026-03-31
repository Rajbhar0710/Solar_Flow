export default function AppearancePage() {
  return (
    <div>
      <h2 className="text-xl font-bold text-gray-900 mb-4">Appearance Settings</h2>
      <p className="text-gray-600 mb-6">Customize theme and display options</p>
      
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="space-y-4">
          <div>
            <h3 className="font-medium text-gray-900 mb-2">Theme</h3>
            <div className="flex gap-3">
              <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">Light</button>
              <button className="px-4 py-2 bg-primary-600 text-white rounded-lg">Dark</button>
              <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">Auto</button>
            </div>
          </div>
          <div className="pt-4">
            <h3 className="font-medium text-gray-900 mb-2">Compact View</h3>
            <p className="text-sm text-gray-500">Show smaller cards in kanban board</p>
          </div>
        </div>
      </div>
    </div>
  );
}