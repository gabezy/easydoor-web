export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  cpf: string;
  name: string;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface TokenResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  tokenType: string;
  type: 'CLIENT' | 'STAFF';
}

export interface UpdateUserRequest {
  email: string;
  active: boolean;
}

export interface SimpleMessageResponse {
  message?: string;
}

export interface SimpleErrorResponse {
  error?: string;
}

export interface ErrorResponse {
  error?: string;
  message?: string;
  status?: number;
  timestamp?: number;
}

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface Address {
  address: string;
  city: string;
  state: string;
  country: string;
  zipCode: string;
}

export interface Role {
  id?: number;
  name?: string;
  description?: string | null;
  permissionCodes?: string[];
}

export interface Permission {
  id?: number;
  code?: string;
  description?: string;
}

export interface User {
  id?: number;
  username?: string;
  email?: string;
  active?: boolean;
  createdAt?: string;
  updatedAt?: string | null;
  lastLogin?: string | null;
  roleNames?: string[];
  permissions?: string[];
}

export interface UserSummary {
  id?: number;
  username?: string;
  email?: string;
  active?: boolean;
  lastLogin?: string | null;
}

export interface Client {
  id?: number;
  name?: string;
  cpf?: string;
  userId?: number;
  user?: UserSummary;
  createdAt?: string;
  updatedAt?: string | null;
}

export interface RealEstateAgent {
  id?: number;
  name?: string;
  cnpj?: string;
  creci?: string;
  phone?: string;
  address?: Address;
  userId?: number;
  user?: UserSummary;
  createdAt?: string;
  updatedAt?: string | null;
}

export interface RealEstateAgentListItem {
  id?: number;
  name?: string;
  cnpj?: string;
  creci?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  zipCode?: string;
  userId?: number;
  username?: string;
  email?: string;
  active?: boolean;
  createdAt?: string;
  updatedAt?: string | null;
}

export interface Locker {
  id?: number;
  serialNumber?: string;
  name?: string;
  coordinates?: Coordinates;
  createdAt?: string;
}

export interface Building {
  id?: number;
  name?: string;
  lockerId?: number;
  locker?: Locker;
  coordinates?: Coordinates;
  area?: number;
  description?: string;
  address?: Address;
  createdAt?: string;
  updatedAt?: string | null;
}

export interface CreateBuildingRequest {
  name: string;
  coordinates: Coordinates;
  area: number;
  description: string;
  address: Address;
  lockerId: number;
}

export interface CreateLockerRequest {
  name: string;
  serialNumber: string;
  coordinates: Coordinates;
}

export interface CreateRealEstateAgentRequest {
  name: string;
  cnpj: string;
  creci: string;
  phone: string;
  username: string;
  email: string;
  password: string;
  address: Address;
}

export interface CreateAppointmentRequest {
  time: string;
  userId: number;
  realEstateAgentId: number;
  buildingId: number;
}

export interface Appointment {
  id?: number;
  time?: string;
  clientId?: number;
  client?: Client;
  realEstateAgentId?: number;
  realEstateAgent?: RealEstateAgent;
  buildingId?: number;
  building?: Building;
  rejectedAt?: string | null;
  approvedAt?: string | null;
  finishedAt?: string | null;
  rating?: number | null;
  createdAt?: string;
  updatedAt?: string | null;
}

export type AppointmentStatus = 'pendente' | 'aprovado' | 'reprovado' | 'finalizado';
export interface AppointmentApprovalRequest {
  approvedUserId: number;
  approved: boolean;
}

export interface PropertyListItem {
  id: number;
  name: string;
  neighborhood: string;
  city: string;
  state: string;
  area: number;
  description: string;
  image: string;
  badge: string;
}

export type AppointmentStatusAction = 'approve' | 'reject' | 'finish';

export interface StaffSession {
  userId: number | null;
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
  tokenType: string;
  username: string;
  roles: string[];
  permissions: string[];
}

export interface ClientSession {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
  tokenType: string;
  userId: number | null;
  username: string;
  email: string;
  name: string;
  cpf: string;
}

export interface AppointmentFilters {
  buildingId?: number;
  realEstateAgentId?: number;
  userId?: number;
  clientId?: number;
  dateFrom?: string;
  dateTo?: string;
  canceled?: boolean;
}
