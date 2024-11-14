// import { Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/react'
import { Bars3Icon, BellIcon, XMarkIcon, HomeIcon, UserIcon, ChartBarIcon, PhotoIcon, CogIcon, ChevronDownIcon } from '@heroicons/react/24/outline'
import { useState } from 'react'
import { Link } from 'react-router-dom';

const navigation = [
  { name: 'Home', href: '/', icon: HomeIcon, current: true },
  { name: 'Super Admin', icon: UserIcon, current: false, subItems: [
      { name: 'Users', href: '/super-admin/users' },
      { name: 'Reports', href: '/super-admin/reports' },
      { name: 'Tasks', href: '/super-admin/tasks' },
      { name: 'Notifications', href: '/notifications' },
    ] 
  },
  { name: 'Statistics', href: '/s', icon: ChartBarIcon, current: false },
  { name: 'Log Board', href: '/calendar', icon: HomeIcon, current: false },
  { name: 'Gallery', href: '/gallery', icon: PhotoIcon, current: false },
  { name: 'Site Management', icon: CogIcon, current: false, subItems: [
      { name: 'Form Builder', href: '/site-management/form-builder' },
      { name: 'Group', href: '/site-management/group' },
      { name: 'Role', href: '/site-management/role' },
      {name: 'Sites', href: "/s"}
    ] 
  },
]

const profileNavigation = [
  { name: "Profile", href: "/profile" },
  { name: "Settings", href: "/settings" },
  { name: "Logout", href: "/logout" }
];

function classNames(...classes) {
  return classes.filter(Boolean).join(' ')
}

export default function Navbar() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [isRightSidebarOpen, setIsRightSidebarOpen] = useState(false)
  const [expandedMenu, setExpandedMenu] = useState(null)

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen)
    if (isRightSidebarOpen) setIsRightSidebarOpen(false)
  }

  const toggleRightSidebar = () => {
    setIsRightSidebarOpen(!isRightSidebarOpen)
    if (isSidebarOpen) setIsSidebarOpen(false)
  }

  const closeSidebar = () => setIsSidebarOpen(false)
  const closeRightSidebar = () => setIsRightSidebarOpen(false)

  const handleExpand = (menuName) => {
    setExpandedMenu(expandedMenu === menuName ? null : menuName)
  }

  return (
    <div>
      <nav className=" sticky top-0 bg-gray-800 border-b border-gray-600">
        <div className="mx-auto max-w-7xl px-2 sm:px-6 lg:px-8">
          <div className="relative flex h-16 items-center justify-between">
            <button
              onClick={toggleSidebar}
              className="relative inline-flex items-center justify-center rounded-md p-2 text-gray-400 hover:bg-gray-700 hover:text-white focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white"
            >
              <span className="sr-only">Open sidebar</span>
              {isSidebarOpen ? (
                <XMarkIcon aria-hidden="true" className="h-6 w-6" />
              ) : (
                <Bars3Icon aria-hidden="true" className="h-6 w-6" />
              )}
            </button>

      <Offcanvas show={show} onHide={handleClose} className="bg-dark text-white">
        <Offcanvas.Header closeButton>
          <Offcanvas.Title className="text-2xl text-white font-mono border-r-2 border-white whitespace-nowrap m-0 tracking-wide overflow-hidden animate-typing animate-blink-caret">
            Auth INC
          </Offcanvas.Title>
        </Offcanvas.Header>
        <Offcanvas.Body>
          <ul className="nav flex flex-col space-y-1">
            <li className="nav-item">
              <Link className="nav-link text-white hover:bg-gray-700 p-2 text-base" to="/" onClick={handleClose}>Home</Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link text-white hover:bg-gray-700 p-2 text-base" to="/st" onClick={handleClose}>Statistics</Link>
            </li>
            <li className="nav-item relative group">
              <Link className="nav-link text-white hover:bg-gray-700 p-2 text-base" to="/s" onClick={handleClose}>
                Site
              </Link>
              <div className="subnav-content absolute hidden group-hover:flex flex-col bg-gray-800 text-white z-10 mt-0 w-full left-0 top-full">
                <ul className="sub-navbar nav flex flex-col space-y-1">
                  <li className="nav-item">
                    <Link className="nav-link text-white hover:bg-gray-400 p-2" to="/s/u" onClick={handleClose}>User</Link>
                  </li>
                  <li className="nav-item">
                    <Link className="nav-link text-white hover:bg-gray-400 p-2" to="/fmbd" onClick={handleClose}>Form Builder</Link>
                  </li>
                  <li className="nav-item">
                    <Link className="nav-link text-white hover:bg-gray-400 p-2" to="/s/grp" onClick={handleClose}>Group</Link>
                  </li>
                  <li className="nav-item">
                    <Link className="nav-link text-white hover:bg-gray-400 p-2" to="/s/r" onClick={handleClose}>Role</Link>
                  </li>
                  <li className="nav-item">
                    <Link className="nav-link text-white hover:bg-gray-400 p-2" to="/s/lp" onClick={handleClose}>Profile</Link>
                  </li>
                  <li className="nav-item">
                    <Link className="nav-link text-white hover:bg-gray-400 p-2" to="/t" onClick={handleClose}>Ticket</Link>
                  </li>
                </ul>
              </div>
            </li>
          </ul>
        </Offcanvas.Body>
      </Offcanvas>
    </div>
  );
}

              <button
                onClick={toggleRightSidebar}
                className="ml-3 relative flex rounded-full bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-gray-800"
              >
                <span className="sr-only">Open user menu</span>
                <img
                  alt="User avatar"
                  src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80"
                  className="h-8 w-8 rounded-full"
                />
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Left Sidebar */}
      <div
        className={`fixed inset-y-0 left-0 z-20 w-64 bg-gray-700 p-4 shadow-lg transform transition-transform duration-300 ease-in-out ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <button
          onClick={closeSidebar}
          className="flex items-center justify-end w-full text-gray-400 hover:text-white"
        >
          <XMarkIcon aria-hidden="true" className="h-6 w-6" />
        </button>
        
        <div className="mt-4 space-y-4">
          {navigation.map((item) => (
            <div key={item.name}>
              <button
                onClick={() => item.subItems ? handleExpand(item.name) : null}
                className={classNames(
                  item.current ? 'bg-gray-800 text-white' : 'text-gray-300',
                  'block flex items-center rounded-md px-2 py-1 text-base text-sm font-small hover:bg-gray-600 hover:text-white w-full '
                )}
              >
                <item.icon className="h-5 w-5 mr-2" aria-hidden="true" />
                {item.name}
                {item.subItems && (
                  <ChevronDownIcon className="h-5 w-5 ml-auto" />
                )}
              </button>
              {item.subItems && (
                <div
                  className={`overflow-hidden transition-all duration-300 ease-in-out ${
                    expandedMenu === item.name ? 'max-h-40 opacity-100' : 'max-h-0 opacity-0'
                  }`}
                >
                  <div className="ml-6 mt-2 space-y-2">
                    {item.subItems.map((subItem) => (
                      <Link
                        key={subItem.name}
                        to={subItem.href}
                        className="block px-2 py-1 text-sm text-gray-300 hover:bg-gray-600 hover:text-white"
                      >
                        {subItem.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Right Sidebar */}
      <div
        className={`fixed inset-y-0 right-0 z-20 w-64 bg-gray-700 p-4 shadow-lg transform transition-transform duration-300 ease-in-out ${isRightSidebarOpen ? 'translate-x-0' : 'translate-x-full'}`}
      >
        <button
          onClick={closeRightSidebar}
          className="flex items-center justify-end w-full text-gray-400 hover:text-white"
        >
          <XMarkIcon aria-hidden="true" className="h-6 w-6" />
        </button>
        
        <div className="mt-4 space-y-4">
          {profileNavigation.map((item) => (
            <Link
              key={item.name}
              to={item.href}
              className="block px-2 py-1 text-sm text-gray-300 hover:bg-gray-600 hover:text-white rounded-md"
            >
              {item.name}
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}