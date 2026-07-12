/**
 * DharaSetu - Comprehensive Type Definitions
 */

export type UserRole = 'CITIZEN' | 'OFFICER' | 'ADMIN' | 'BANK' | 'COURT';

export interface User {
  id: string;
  username: string;
  fullName: string;
  aadhaarNumber: string; // 12-digit mock Aadhaar
  role: UserRole;
  isFarmer?: boolean;
}

export interface LandRecord {
  id: string; // Unique Property ID e.g., DS-UP-12401
  khasraNo: string; // Survey/Plot Number
  khataNo: string; // Holding Number
  areaSqMtr: number;
  ownerName: string;
  ownerAadhaar: string; // Mock Aadhaar of current owner
  ownerAadhaarHash: string; // SHA-256 styled hash for privacy
  state: string;
  district: string;
  village: string;
  status: 'VERIFIED' | 'MUTATION_PENDING' | 'DISPUTED' | 'LOCKED';
  blockchainHash: string;
  lastUpdated: string;
  disputeDetails?: {
    caseNo: string;
    forum: string;
    description: string;
    dateFiled: string;
  };
  latitude: number; // For Leaflet Map GIS simulation
  longitude: number; // For Leaflet Map GIS simulation
  boundaryCoordinates?: [number, number][]; // Polygon bounds
}

export interface LedgerBlock {
  index: number;
  previousHash: string;
  timestamp: string;
  transactionId: string;
  propertyId: string;
  khasraNo: string;
  sellerName: string;
  buyerName: string;
  buyerAadhaar: string;
  stampDuty: number;
  salePrice: number;
  hash: string;
  remarks?: string;
}

export interface TransferRequest {
  id: string; // e.g. TR-55102
  propertyId: string;
  khasraNo: string;
  sellerName: string;
  sellerAadhaar: string;
  buyerName: string;
  buyerAadhaar: string;
  salePrice: number;
  stampDuty: number;
  documentName: string;
  documentIpfsHash: string; // IPFS Content Addressing
  documentVerified: boolean;
  status: 'PENDING_DOCUMENT_VERIFICATION' | 'PENDING_OTP_ESIGN' | 'PENDING_OFFICER_APPROVAL' | 'APPROVED' | 'REJECTED';
  rejectionReason?: string;
  timestamp: string;
  otpCode?: string; // OTP code simulated for eSign
  isOtpVerified?: boolean;
}

export interface CourtLitigation {
  id: string;
  propertyId: string;
  khasraNo: string;
  caseNo: string;
  forum: string;
  plaintiff: string;
  defendant: string;
  description: string;
  status: 'ACTIVE' | 'RESOLVED';
  dateFiled: string;
}

export interface Complaint {
  id: string;
  propertyId?: string;
  complainantName: string;
  complainantAadhaar: string;
  category: 'Encroachment' | 'Illegal Boundary Shift' | 'Fraudulent Double Registry' | 'Inheritance Issue';
  description: string;
  status: 'OPEN' | 'INVESTIGATING' | 'RESOLVED';
  officerRemarks?: string;
  timestamp: string;
}

export interface LockerDocument {
  id: string;
  propertyId: string;
  title: string;
  category: 'Sale Deed' | 'Mutation Certificate' | 'Land Map (Naksha)' | 'Tax Receipt' | 'Legal Heir Certificate';
  ipfsHash: string;
  sizeKb: number;
  dateUploaded: string;
}

export interface StateStats {
  name: string;
  code: string;
  totalRecords: number;
  verifiedPercentage: number;
  activeDisputes: number;
  pendingMutations: number;
  disputeHotspots: string[];
}
