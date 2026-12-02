import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import Topbar from './Topbar'

export default function Layout() {
  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar />
      <div className="lg:pl-[260px]">
        <Topbar />
        <main className="p-4 sm:p-6 lg:p-8 max-w-[1600px] mx-auto fade-in">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
