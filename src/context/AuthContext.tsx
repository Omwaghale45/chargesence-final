import React, { createContext, useContext, useState, useEffect } from 'react'
import { MOCK_DB } from '../data/mock-db'
import type { ChargingStation } from '../data/models'

export type UserRole = 'user' | 'station_manager'

export interface UserAccount {
  id: string
  username: string
  name: string
  role: UserRole
  email: string
  avatar?: string
  vehicleModel?: string
  managedStationIds?: string[] // For station managers
  stationNames?: string[] // Readable station names
  organization?: string
}

export interface AuditLogEntry {
  id: string
  timestamp: string
  userId: string
  userName: string
  role: UserRole
  action: string
  ip: string
  details: string
  status: 'SUCCESS' | 'WARNING' | 'ALERT'
}

export interface ActiveSession {
  id: string
  userId: string
  userName: string
  role: UserRole
  ip: string
  device: string
  location: string
  loginTime: string
  lastActive: string
  currentPath: string
}

export interface UserLocation {
  lat: number
  lng: number
  name: string
  isCustom?: boolean
}

// Predefined Accounts (EV Driver & Station Managers)
export const PREDEFINED_USERS: Record<string, { user: UserAccount; password: string }> = {
  // Station Manager 1: Vijay Nagar & Scheme 54 Hubs
  manager_vijay: {
    user: {
      id: 'usr_mgr_vijay',
      username: 'manager_vijay',
      name: 'Rajesh Sharma (Vijay Nagar & Scheme 54 Hubs)',
      role: 'station_manager',
      email: 'rajesh.vijaynagar@evcpo.com',
      organization: 'ChargeZone Indore North',
      avatar: '⚡',
      managedStationIds: [], // Populated dynamically below
      stationNames: ['Vijay Nagar Hub', 'Scheme 54 FastCharge']
    },
    password: 'manager@123'
  },
  // Station Manager 2: Palasia & Chappan Dukan Hubs
  manager_palasia: {
    user: {
      id: 'usr_mgr_palasia',
      username: 'manager_palasia',
      name: 'Anita Verma (Palasia & Chappan Dukan Hubs)',
      role: 'station_manager',
      email: 'anita.palasia@tataev.com',
      organization: 'Tata Power EZ Charge Central',
      avatar: '🔌',
      managedStationIds: [],
      stationNames: ['Old Palasia EV Point', 'Chappan Dukan Power Link']
    },
    password: 'manager@123'
  },
  // Station Manager 3: Super Corridor IT Hub & Airport Road
  manager_supercorridor: {
    user: {
      id: 'usr_mgr_super',
      username: 'manager_supercorridor',
      name: 'Vikramaditya Joshi (Super Corridor SEZ Hub)',
      role: 'station_manager',
      email: 'vikram.supercorridor@statiq.in',
      organization: 'Statiq Grid Indore West',
      avatar: '🔋',
      managedStationIds: [],
      stationNames: ['Super Corridor TCS/Infosys Hub', 'Airport Road Station']
    },
    password: 'manager@123'
  },
  // EV Driver (User)
  user_driver: {
    user: {
      id: 'usr_driver_01',
      username: 'ev_driver',
      name: 'Rohit Patel (EV Driver)',
      role: 'user',
      email: 'rohit.patel@gmail.com',
      vehicleModel: 'Tata Nexon EV Max (40.5 kWh)',
      organization: 'Indore EV Commuters Community',
      avatar: '🚗'
    },
    password: 'driver@123'
  }
}

// Default Indore user location: Palasia / Vijay Nagar area
export const DEFAULT_USER_LOCATION: UserLocation = {
  lat: 22.7244,
  lng: 75.8839,
  name: 'Old Palasia, Indore'
}

export const INDORE_LANDMARKS: UserLocation[] = [
  { name: 'Palasia / MG Road (Center)', lat: 22.7244, lng: 75.8839 },
  { name: 'Vijay Nagar Square / Scheme 54', lat: 22.7533, lng: 75.8937 },
  { name: 'Super Corridor IT Hub (TCS/Infosys)', lat: 22.7742, lng: 75.8055 },
  { name: 'Rajwada / Sarafa Bazaar (Old City)', lat: 22.7186, lng: 75.8554 },
  { name: 'Bhawarkua / DAVV Campus (South)', lat: 22.6908, lng: 75.8655 },
  { name: 'Sanwer Road Industrial Area (North)', lat: 22.7785, lng: 75.8562 },
  { name: 'Rau / Silicon City (AB Road South)', lat: 22.6472, lng: 75.8142 },
  { name: 'Phoenix Citadel / Bypass Corridor', lat: 22.7295, lng: 75.9420 },
  { name: 'Airport Road / Gandhi Nagar', lat: 22.7380, lng: 75.8115 },
]

interface AuthContextType {
  user: UserAccount | null
  role: UserRole
  isAuthenticated: boolean
  isLoginModalOpen: boolean
  userLocation: UserLocation
  auditLogs: AuditLogEntry[]
  activeSessions: ActiveSession[]
  managedStations: ChargingStation[]
  openLoginModal: () => void
  closeLoginModal: () => void
  login: (username: string, password: string) => { success: boolean; error?: string }
  quickLogin: (roleKey: 'manager_vijay' | 'manager_palasia' | 'manager_supercorridor' | 'user_driver') => void
  logout: () => void
  switchRole: (newRole: UserRole) => void
  setUserLocation: (loc: UserLocation) => void
  logAuditEvent: (action: string, details: string, status?: 'SUCCESS' | 'WARNING' | 'ALERT') => void
  revokeSession: (sessionId: string) => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Pre-seed station allocations for managers dynamically from MOCK_DB
  const allStations = MOCK_DB.stations

  // Populate manager station IDs based on station names
  if (PREDEFINED_USERS.manager_vijay.user.managedStationIds?.length === 0) {
    const vijayStations = allStations.filter(s => /vijay|scheme 54|scheme 78|brilliant/i.test(s.name)).slice(0, 3)
    PREDEFINED_USERS.manager_vijay.user.managedStationIds = vijayStations.length > 0 
      ? vijayStations.map(s => s.id) 
      : [allStations[0]?.id, allStations[1]?.id].filter(Boolean)
  }
  if (PREDEFINED_USERS.manager_palasia.user.managedStationIds?.length === 0) {
    const palasiaStations = allStations.filter(s => /palasia|chappan|mg road|treasure/i.test(s.name)).slice(0, 3)
    PREDEFINED_USERS.manager_palasia.user.managedStationIds = palasiaStations.length > 0 
      ? palasiaStations.map(s => s.id) 
      : [allStations[2]?.id, allStations[3]?.id].filter(Boolean)
  }
  if (PREDEFINED_USERS.manager_supercorridor.user.managedStationIds?.length === 0) {
    const superStations = allStations.filter(s => /super|corridor|airport|tcs|infosys/i.test(s.name)).slice(0, 3)
    PREDEFINED_USERS.manager_supercorridor.user.managedStationIds = superStations.length > 0 
      ? superStations.map(s => s.id) 
      : [allStations[4]?.id, allStations[5]?.id].filter(Boolean)
  }

  // Load persistent user from localStorage (default: EV Driver or last session)
  const [user, setUser] = useState<UserAccount | null>(() => {
    try {
      const saved = localStorage.getItem('chargesense_auth_user')
      if (saved) {
        const parsed = JSON.parse(saved)
        if (parsed.role === 'station_manager' || parsed.role === 'user') {
          return parsed
        }
      }
    } catch (e) {
      console.warn('Failed to load user session:', e)
    }
    // Default session: User (EV Driver)
    return PREDEFINED_USERS.user_driver.user
  })

  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false)
  const [userLocation, setUserLocationState] = useState<UserLocation>(() => {
    try {
      const saved = localStorage.getItem('chargesense_user_location')
      if (saved) return JSON.parse(saved)
    } catch (e) {
      console.warn('Failed to load user location:', e)
    }
    return DEFAULT_USER_LOCATION
  })

  // Initial Seed Audit Logs
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([
    {
      id: 'log_2',
      timestamp: new Date(Date.now() - 1000 * 60 * 18).toLocaleTimeString() + ' Today',
      userId: 'usr_mgr_vijay',
      userName: 'Rajesh Sharma',
      role: 'station_manager',
      action: 'FEEDER_TELEMETRY_SYNC',
      ip: '49.36.120.45',
      details: 'Synced telemetry for Vijay Nagar Hub [FDR-452-09]. Load 74%.',
      status: 'SUCCESS'
    },
    {
      id: 'log_3',
      timestamp: new Date(Date.now() - 1000 * 60 * 12).toLocaleTimeString() + ' Today',
      userId: 'usr_driver_01',
      userName: 'Rohit Patel',
      role: 'user',
      action: 'SLOT_RESERVATION',
      ip: '157.34.89.210',
      details: 'Booked off-peak charging slot at Palasia Hub for 21:30.',
      status: 'SUCCESS'
    }
  ])

  // Active Sessions Monitoring
  const [activeSessions, setActiveSessions] = useState<ActiveSession[]>([
    {
      id: 'sess_mgr_1',
      userId: 'usr_mgr_vijay',
      userName: 'Rajesh Sharma (Station Manager)',
      role: 'station_manager',
      ip: '49.36.120.45',
      device: 'Firefox on macOS (Laptop)',
      location: 'Indore North (Vijay Nagar)',
      loginTime: '18:42:10',
      lastActive: '2m ago',
      currentPath: '/grid'
    },
    {
      id: 'sess_drv_1',
      userId: 'usr_driver_01',
      userName: 'Rohit Patel (EV Driver)',
      role: 'user',
      ip: '157.34.89.210',
      device: 'Mobile Safari on iPhone 15',
      location: 'Old Palasia, Indore',
      loginTime: '18:48:33',
      lastActive: '1m ago',
      currentPath: '/booking'
    },
    {
      id: 'sess_mgr_2',
      userId: 'usr_mgr_palasia',
      userName: 'Anita Verma (Station Manager)',
      role: 'station_manager',
      ip: '114.143.20.91',
      device: 'Chrome on Android (Tablet)',
      location: 'Indore Central (New Palasia)',
      loginTime: '17:30:19',
      lastActive: '6m ago',
      currentPath: '/forecast'
    }
  ])

  // Save session changes to localStorage
  useEffect(() => {
    if (user) {
      localStorage.setItem('chargesense_auth_user', JSON.stringify(user))
    } else {
      localStorage.removeItem('chargesense_auth_user')
    }
  }, [user])

  const logAuditEvent = (action: string, details: string, status: 'SUCCESS' | 'WARNING' | 'ALERT' = 'SUCCESS') => {
    const newLog: AuditLogEntry = {
      id: `log_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toLocaleTimeString() + ' Today',
      userId: user?.id || 'anonymous',
      userName: user?.name || 'Guest User',
      role: user?.role || 'user',
      action,
      ip: '103.24.188.' + Math.floor(Math.random() * 200 + 10),
      details,
      status
    }
    setAuditLogs(prev => [newLog, ...prev.slice(0, 49)])
  }

  const login = (usernameInput: string, passwordInput: string) => {
    const trimmedUser = usernameInput.trim().toLowerCase()
    const trimmedPass = passwordInput.trim()

    // Find account
    const matchedKey = Object.keys(PREDEFINED_USERS).find(key => {
      const acc = PREDEFINED_USERS[key]
      return acc.user.username.toLowerCase() === trimmedUser
    })

    if (!matchedKey) {
      logAuditEvent('FAILED_LOGIN_ATTEMPT', `Unknown username attempted: "${usernameInput}"`, 'WARNING')
      return { success: false, error: 'Invalid username. Please check your credentials or use the demo accounts.' }
    }

    const target = PREDEFINED_USERS[matchedKey]
    if (target.password !== trimmedPass) {
      logAuditEvent('FAILED_PASSWORD_ATTEMPT', `Incorrect password for user: "${target.user.username}"`, 'WARNING')
      return { success: false, error: 'Incorrect password for ' + target.user.username }
    }

    // Success
    setUser(target.user)
    setIsLoginModalOpen(false)
    logAuditEvent('USER_LOGIN', `Logged in successfully as ${target.user.role.toUpperCase()} (${target.user.name})`, 'SUCCESS')
    return { success: true }
  }

  const quickLogin = (roleKey: 'manager_vijay' | 'manager_palasia' | 'manager_supercorridor' | 'user_driver') => {
    const target = PREDEFINED_USERS[roleKey]
    if (target) {
      setUser(target.user)
      setIsLoginModalOpen(false)
      logAuditEvent('QUICK_ROLE_SWITCH', `Switched active session to: ${target.user.name} (${target.user.role})`, 'SUCCESS')
    }
  }

  const switchRole = (newRole: UserRole) => {
    if (newRole === 'station_manager') {
      quickLogin('manager_vijay')
    } else {
      quickLogin('user_driver')
    }
  }

  const logout = () => {
    logAuditEvent('USER_LOGOUT', `User ${user?.name || 'anonymous'} logged out.`, 'SUCCESS')
    // Reset to default driver user
    setUser(PREDEFINED_USERS.user_driver.user)
  }

  const setUserLocation = (loc: UserLocation) => {
    setUserLocationState(loc)
    try {
      localStorage.setItem('chargesense_user_location', JSON.stringify(loc))
    } catch (e) {
      console.warn(e)
    }
    logAuditEvent('LOCATION_UPDATED', `User set location to ${loc.name} [${loc.lat.toFixed(4)}, ${loc.lng.toFixed(4)}]`, 'SUCCESS')
  }

  const revokeSession = (sessionId: string) => {
    setActiveSessions(prev => prev.filter(s => s.id !== sessionId))
    logAuditEvent('SESSION_REVOKED', `Session revoked [${sessionId}]`, 'ALERT')
  }

  // Filter manager's owned stations if role is station_manager
  const managedStations: ChargingStation[] = user?.role === 'station_manager'
    ? allStations.filter(s => user.managedStationIds?.includes(s.id))
    : allStations

  const role = user?.role || 'user'

  return (
    <AuthContext.Provider value={{
      user,
      role,
      isAuthenticated: !!user,
      isLoginModalOpen,
      userLocation,
      auditLogs,
      activeSessions,
      managedStations,
      openLoginModal: () => setIsLoginModalOpen(true),
      closeLoginModal: () => setIsLoginModalOpen(false),
      login,
      quickLogin,
      logout,
      switchRole,
      setUserLocation,
      logAuditEvent,
      revokeSession,
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
