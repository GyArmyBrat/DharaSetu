import { useState, useEffect } from 'react';
import { 
  LandRecord, 
  LedgerBlock, 
  TransferRequest, 
  CourtLitigation, 
  Complaint, 
  LockerDocument, 
  User,
  UserRole
} from '../types';
import { 
  SEED_LAND_RECORDS, 
  SEED_LEDGER_BLOCKS, 
  SEED_TRANSFER_REQUESTS, 
  SEED_COURT_LITIGATIONS, 
  SEED_COMPLAINTS, 
  SEED_LOCKER_DOCUMENTS 
} from '../data';
import { hashBlock, generateIPFSHash, calculateSHA256 } from '../utils';
import { 
  collection, 
  getDocs, 
  setDoc, 
  doc, 
  updateDoc 
} from 'firebase/firestore';
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { db, auth, googleProvider } from '../firebase';

// Default User: Rajesh Kumar Yadav (Citizen)
const DEFAULT_USER: User = {
  id: "U-CITIZEN-01",
  username: "rajesh_yadav",
  fullName: "Rajesh Kumar Yadav",
  aadhaarNumber: "453289012435",
  role: "CITIZEN",
  isFarmer: true
};

function serializeLandRecordForFirestore(record: LandRecord) {
  const { boundaryCoordinates, ...rest } = record;
  
  // Create a clean copy without undefined fields
  const cleanRest: any = {};
  Object.keys(rest).forEach(key => {
    if ((rest as any)[key] !== undefined) {
      cleanRest[key] = (rest as any)[key];
    }
  });

  if (!boundaryCoordinates) return cleanRest;
  
  // Convert [number, number][] to {lat: number, lng: number}[]
  const serializedCoords = boundaryCoordinates.map(coord => ({
    lat: coord[0],
    lng: coord[1]
  }));
  
  return {
    ...cleanRest,
    boundaryCoordinates: serializedCoords
  };
}

function deserializeLandRecordFromFirestore(data: any): LandRecord {
  const { boundaryCoordinates, ...rest } = data;
  if (!boundaryCoordinates) return rest as LandRecord;
  
  // If boundaryCoordinates is already in [number, number][] format (e.g. from local storage fallback)
  if (Array.isArray(boundaryCoordinates) && boundaryCoordinates.length > 0 && Array.isArray(boundaryCoordinates[0])) {
    return data as LandRecord;
  }
  
  // Convert {lat: number, lng: number}[] back to [number, number][]
  const deserializedCoords: [number, number][] = boundaryCoordinates.map((coord: any) => {
    if (Array.isArray(coord)) {
      return [coord[0], coord[1]] as [number, number];
    }
    return [
      coord.lat !== undefined ? coord.lat : coord[0],
      coord.lng !== undefined ? coord.lng : coord[1]
    ] as [number, number];
  });
  
  return {
    ...rest,
    boundaryCoordinates: deserializedCoords
  } as LandRecord;
}

export function useDharaSetuState() {
  const [landRecords, setLandRecords] = useState<LandRecord[]>([]);
  const [ledgerBlocks, setLedgerBlocks] = useState<LedgerBlock[]>([]);
  const [transferRequests, setTransferRequests] = useState<TransferRequest[]>([]);
  const [courtLitigations, setCourtLitigations] = useState<CourtLitigation[]>([]);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [lockerDocuments, setLockerDocuments] = useState<LockerDocument[]>([]);
  
  // Current logged in user context
  const [currentUser, setCurrentUser] = useState<User>(DEFAULT_USER);
  const [firebaseUser, setFirebaseUser] = useState<any>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  // Initialize from Firestore with LocalStorage fallbacks
  useEffect(() => {
    const loadData = async () => {
      try {
        // 1. Land Records
        const lrRef = collection(db, "land_records");
        const lrSnap = await getDocs(lrRef);
        let currentRecords: LandRecord[] = [];
        if (lrSnap.empty) {
          // Seed
          for (const record of SEED_LAND_RECORDS) {
            await setDoc(doc(db, "land_records", record.id), serializeLandRecordForFirestore(record));
          }
          currentRecords = SEED_LAND_RECORDS;
        } else {
          lrSnap.forEach(doc => currentRecords.push(deserializeLandRecordFromFirestore(doc.data())));
        }
        setLandRecords(currentRecords);

        // 2. Ledger Blocks
        const lbRef = collection(db, "ledger_blocks");
        const lbSnap = await getDocs(lbRef);
        let currentBlocks: LedgerBlock[] = [];
        if (lbSnap.empty) {
          for (const block of SEED_LEDGER_BLOCKS) {
            await setDoc(doc(db, "ledger_blocks", String(block.index)), block);
          }
          currentBlocks = SEED_LEDGER_BLOCKS;
        } else {
          lbSnap.forEach(doc => currentBlocks.push(doc.data() as LedgerBlock));
        }
        setLedgerBlocks(currentBlocks.sort((a, b) => a.index - b.index));

        // 3. Transfer Requests
        const trRef = collection(db, "transfer_requests");
        const trSnap = await getDocs(trRef);
        let currentRequests: TransferRequest[] = [];
        if (trSnap.empty) {
          for (const req of SEED_TRANSFER_REQUESTS) {
            await setDoc(doc(db, "transfer_requests", req.id), req);
          }
          currentRequests = SEED_TRANSFER_REQUESTS;
        } else {
          trSnap.forEach(doc => currentRequests.push(doc.data() as TransferRequest));
        }
        setTransferRequests(currentRequests);

        // 4. Court Litigations
        const clRef = collection(db, "court_litigations");
        const clSnap = await getDocs(clRef);
        let currentLits: CourtLitigation[] = [];
        if (clSnap.empty) {
          for (const lit of SEED_COURT_LITIGATIONS) {
            await setDoc(doc(db, "court_litigations", lit.id), lit);
          }
          currentLits = SEED_COURT_LITIGATIONS;
        } else {
          clSnap.forEach(doc => currentLits.push(doc.data() as CourtLitigation));
        }
        setCourtLitigations(currentLits);

        // 5. Complaints
        const cmpRef = collection(db, "complaints");
        const cmpSnap = await getDocs(cmpRef);
        let currentCmps: Complaint[] = [];
        if (cmpSnap.empty) {
          for (const cmp of SEED_COMPLAINTS) {
            await setDoc(doc(db, "complaints", cmp.id), cmp);
          }
          currentCmps = SEED_COMPLAINTS;
        } else {
          cmpSnap.forEach(doc => currentCmps.push(doc.data() as Complaint));
        }
        setComplaints(currentCmps);

        // 6. Locker Documents
        const ldRef = collection(db, "locker_documents");
        const ldSnap = await getDocs(ldRef);
        let currentDocs: LockerDocument[] = [];
        if (ldSnap.empty) {
          for (const ld of SEED_LOCKER_DOCUMENTS) {
            await setDoc(doc(db, "locker_documents", ld.id), ld);
          }
          currentDocs = SEED_LOCKER_DOCUMENTS;
        } else {
          ldSnap.forEach(doc => currentDocs.push(doc.data() as LockerDocument));
        }
        setLockerDocuments(currentDocs);
      } catch (error) {
        console.error("Error loading or seeding Firestore, falling back to LocalStorage:", error);
        // Fallback to local storage
        const storedRecords = localStorage.getItem('ds_land_records');
        const storedBlocks = localStorage.getItem('ds_ledger_blocks');
        const storedRequests = localStorage.getItem('ds_transfer_requests');
        const storedLitigations = localStorage.getItem('ds_court_litigations');
        const storedComplaints = localStorage.getItem('ds_complaints');
        const storedDocuments = localStorage.getItem('ds_locker_documents');

        if (storedRecords) setLandRecords(JSON.parse(storedRecords));
        else setLandRecords(SEED_LAND_RECORDS);

        if (storedBlocks) setLedgerBlocks(JSON.parse(storedBlocks));
        else setLedgerBlocks(SEED_LEDGER_BLOCKS);

        if (storedRequests) setTransferRequests(JSON.parse(storedRequests));
        else setTransferRequests(SEED_TRANSFER_REQUESTS);

        if (storedLitigations) setCourtLitigations(JSON.parse(storedLitigations));
        else setCourtLitigations(SEED_COURT_LITIGATIONS);

        if (storedComplaints) setComplaints(JSON.parse(storedComplaints));
        else setComplaints(SEED_COMPLAINTS);

        if (storedDocuments) setLockerDocuments(JSON.parse(storedDocuments));
        else setLockerDocuments(SEED_LOCKER_DOCUMENTS);
      }
    };

    loadData();

    // Authenticated user state subscription
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setIsAuthLoading(false);
      if (user) {
        const username = user.email?.split('@')[0] || "google_user";
        setCurrentUser({
          id: user.uid,
          username,
          fullName: user.displayName || "Google Authenticated User",
          aadhaarNumber: "453289012435",
          role: "CITIZEN",
          isFarmer: true,
          email: user.email || "",
          photoURL: user.photoURL || ""
        } as any);
      } else {
        const storedUser = localStorage.getItem('ds_current_user');
        if (storedUser) {
          setCurrentUser(JSON.parse(storedUser));
        } else {
          setCurrentUser(DEFAULT_USER);
        }
      }
    });

    return () => unsubscribe();
  }, []);

  // Sync state to localstorage helper
  const syncToLocalStorage = (key: string, data: any) => {
    localStorage.setItem(key, JSON.stringify(data));
  };

  // Switch Active Role
  const switchUserRole = (role: UserRole, customAadhaar?: string) => {
    let mockUser: User = {
      id: firebaseUser ? firebaseUser.uid : `U-${role}-${Date.now()}`,
      username: firebaseUser ? (firebaseUser.email?.split('@')[0] || `mock_${role.toLowerCase()}`) : `mock_${role.toLowerCase()}`,
      fullName: firebaseUser ? (firebaseUser.displayName || `${role.charAt(0) + role.slice(1).toLowerCase()} Desk Node`) : (role === 'CITIZEN' ? "Rajesh Kumar Yadav" : `${role.charAt(0) + role.slice(1).toLowerCase()} Desk Node`),
      aadhaarNumber: customAadhaar || (role === 'CITIZEN' ? "453289012435" : "999988887777"),
      role: role,
      isFarmer: role === 'CITIZEN'
    };
    
    // Custom names for fun and realism
    if (!firebaseUser) {
      if (role === 'OFFICER') {
        mockUser.fullName = "Shri R.K. Pathak (SDM Registrar)";
      } else if (role === 'ADMIN') {
        mockUser.fullName = "Central Admin Node";
      } else if (role === 'COURT') {
        mockUser.fullName = "District Revenue Magistrate Desk";
      } else if (role === 'BANK') {
        mockUser.fullName = "State Bank Loan Desk";
      }
    } else {
      // Retain Google authenticated status but with administrative role names
      if (role === 'OFFICER') {
        mockUser.fullName = `Shri ${firebaseUser.displayName} (SDM Registrar)`;
      } else if (role === 'ADMIN') {
        mockUser.fullName = `${firebaseUser.displayName} (Central Admin Node)`;
      } else if (role === 'COURT') {
        mockUser.fullName = `${firebaseUser.displayName} (District Revenue Magistrate)`;
      } else if (role === 'BANK') {
        mockUser.fullName = `${firebaseUser.displayName} (State Bank Loan Desk)`;
      }
    }

    setCurrentUser(mockUser);
    syncToLocalStorage('ds_current_user', mockUser);
  };

  // Reset entire database to default seeded data in Firestore
  const resetDatabase = async () => {
    try {
      // Sync seeded data over documents
      for (const record of SEED_LAND_RECORDS) {
        await setDoc(doc(db, "land_records", record.id), serializeLandRecordForFirestore(record));
      }
      for (const block of SEED_LEDGER_BLOCKS) {
        await setDoc(doc(db, "ledger_blocks", String(block.index)), block);
      }
      for (const req of SEED_TRANSFER_REQUESTS) {
        await setDoc(doc(db, "transfer_requests", req.id), req);
      }
      for (const lit of SEED_COURT_LITIGATIONS) {
        await setDoc(doc(db, "court_litigations", lit.id), lit);
      }
      for (const cmp of SEED_COMPLAINTS) {
        await setDoc(doc(db, "complaints", cmp.id), cmp);
      }
      for (const ld of SEED_LOCKER_DOCUMENTS) {
        await setDoc(doc(db, "locker_documents", ld.id), ld);
      }
    } catch (e) {
      console.error("Firestore reset failed:", e);
    }

    localStorage.removeItem('ds_land_records');
    localStorage.removeItem('ds_ledger_blocks');
    localStorage.removeItem('ds_transfer_requests');
    localStorage.removeItem('ds_court_litigations');
    localStorage.removeItem('ds_complaints');
    localStorage.removeItem('ds_locker_documents');
    localStorage.removeItem('ds_current_user');

    setLandRecords(SEED_LAND_RECORDS);
    setLedgerBlocks(SEED_LEDGER_BLOCKS);
    setTransferRequests(SEED_TRANSFER_REQUESTS);
    setCourtLitigations(SEED_COURT_LITIGATIONS);
    setComplaints(SEED_COMPLAINTS);
    setLockerDocuments(SEED_LOCKER_DOCUMENTS);
    setCurrentUser(DEFAULT_USER);

    // Force page reload to ensure pristine re-render of Leaflet maps and states
    window.location.reload();
  };

  // Authentication utility functions
  const loginWithGoogle = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      return { success: true, user: result.user };
    } catch (err: any) {
      console.error("Google sign in error", err);
      return { success: false, error: err.message };
    }
  };

  const logoutUser = async () => {
    try {
      await signOut(auth);
      localStorage.removeItem('ds_current_user');
      setCurrentUser(DEFAULT_USER);
      return { success: true };
    } catch (err: any) {
      console.error("Logout error", err);
      return { success: false, error: err.message };
    }
  };

  // CITIZEN: Submit a new land transfer request
  const submitTransferRequest = (
    propertyId: string,
    buyerName: string,
    buyerAadhaar: string,
    salePrice: number,
    stampDuty: number,
    documentFile: { name: string; sizeKb: number }
  ) => {
    const prop = landRecords.find(p => p.id === propertyId);
    if (!prop) return { success: false, error: "Property record not found" };

    // Smart Rule check: Is there a litigation stay?
    const hasStay = courtLitigations.some(lit => lit.propertyId === propertyId && lit.status === 'ACTIVE');
    if (hasStay) {
      return { 
        success: false, 
        error: "🔴 TRANSFER BLOCKED: This Khasra plot is currently locked under active Sub-Divisional Court Litigations." 
      };
    }

    const newRequest: TransferRequest = {
      id: `TR-${Math.floor(10000 + Math.random() * 90000)}`,
      propertyId,
      khasraNo: prop.khasraNo,
      sellerName: prop.ownerName,
      sellerAadhaar: prop.ownerAadhaar,
      buyerName,
      buyerAadhaar,
      salePrice,
      stampDuty,
      documentName: documentFile.name,
      documentIpfsHash: generateIPFSHash(documentFile.name + Date.now()),
      documentVerified: false,
      status: 'PENDING_DOCUMENT_VERIFICATION',
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      otpCode: Math.floor(1000 + Math.random() * 9000).toString(),
      isOtpVerified: false
    };

    const updated = [newRequest, ...transferRequests];
    setTransferRequests(updated);
    syncToLocalStorage('ds_transfer_requests', updated);
    
    // Save to Firestore
    setDoc(doc(db, "transfer_requests", newRequest.id), newRequest).catch(e => console.error(e));

    // Also update Khasra status to Mutation Pending
    const updatedRecords = landRecords.map(r => {
      if (r.id === propertyId) {
        const u = { ...r, status: 'MUTATION_PENDING' as const };
        setDoc(doc(db, "land_records", propertyId), serializeLandRecordForFirestore(u)).catch(e => console.error(e));
        return u;
      }
      return r;
    });
    setLandRecords(updatedRecords);
    syncToLocalStorage('ds_land_records', updatedRecords);

    return { success: true, request: newRequest };
  };

  // OFFICER: Step 1 - Mark document verified/unverified
  const verifyDocument = (requestId: string, verified: boolean) => {
    const updated = transferRequests.map(req => {
      if (req.id === requestId) {
        const u = { 
          ...req, 
          documentVerified: verified,
          status: verified ? 'PENDING_OTP_ESIGN' as const : 'REJECTED' as const,
          rejectionReason: verified ? undefined : "Submitted Sale Deed / Survey map is unverified or lacks valid registrar seal."
        };
        setDoc(doc(db, "transfer_requests", requestId), u).catch(e => console.error(e));
        return u;
      }
      return req;
    });

    setTransferRequests(updated);
    syncToLocalStorage('ds_transfer_requests', updated);
  };

  // CITIZEN/OFFICER: Step 2 - Verify OTP for Aadhaar eSign
  const verifyEsignOtp = (requestId: string, code: string) => {
    const req = transferRequests.find(r => r.id === requestId);
    if (!req) return { success: false, error: "Request not found" };

    if (req.otpCode === code) {
      const updated = transferRequests.map(r => {
        if (r.id === requestId) {
          const u = { 
            ...r, 
            isOtpVerified: true,
            status: 'PENDING_OFFICER_APPROVAL' as const
          };
          setDoc(doc(db, "transfer_requests", requestId), u).catch(e => console.error(e));
          return u;
        }
        return r;
      });
      setTransferRequests(updated);
      syncToLocalStorage('ds_transfer_requests', updated);
      return { success: true };
    }
    return { success: false, error: "Incorrect OTP. Please enter the correct eSign code sent to Aadhaar-linked mobile." };
  };

  // OFFICER: Step 3 - Final Approve & Mutate Land Records
  const approveMutation = (requestId: string, remarks?: string) => {
    const req = transferRequests.find(r => r.id === requestId);
    if (!req) return { success: false, error: "Mutation request not found" };

    const prop = landRecords.find(p => p.id === req.propertyId);
    if (!prop) return { success: false, error: "Property not found" };

    // Verify blocking court stays before executing smart mutation
    const hasStay = courtLitigations.some(lit => lit.propertyId === req.propertyId && lit.status === 'ACTIVE');
    if (hasStay) {
      return { success: false, error: "MUTATION BLOCKED: Active civil stay order detected in registry database." };
    }

    // 1. Update transfer request status
    const updatedRequests = transferRequests.map(r => {
      if (r.id === requestId) {
        const u = { ...r, status: 'APPROVED' as const };
        setDoc(doc(db, "transfer_requests", requestId), u).catch(e => console.error(e));
        return u;
      }
      return r;
    });
    setTransferRequests(updatedRequests);
    syncToLocalStorage('ds_transfer_requests', updatedRequests);

    // 2. Mine new immutable Blockchain Ledger Block
    const lastBlock = ledgerBlocks[ledgerBlocks.length - 1];
    const newBlockIndex = lastBlock ? lastBlock.index + 1 : 1;
    const prevHash = lastBlock ? lastBlock.hash : "0000000000000000000000000000000000000000000000000000000000000000";
    const timestampStr = new Date().toISOString().replace('T', ' ').substring(0, 19) + " IST";

    const computedHash = hashBlock(
      newBlockIndex,
      prevHash,
      timestampStr,
      req.propertyId,
      req.buyerName,
      req.sellerName,
      req.salePrice
    );

    const newBlock: LedgerBlock = {
      index: newBlockIndex,
      previousHash: prevHash,
      timestamp: timestampStr,
      transactionId: `TX-${Math.floor(100000 + Math.random() * 900000)}`,
      propertyId: req.propertyId,
      khasraNo: req.khasraNo,
      sellerName: req.sellerName,
      buyerName: req.buyerName,
      buyerAadhaar: req.buyerAadhaar,
      stampDuty: req.stampDuty,
      salePrice: req.salePrice,
      hash: computedHash,
      remarks: remarks || "Automated smart contract mutation ledger consensus completed."
    };

    const updatedBlocks = [...ledgerBlocks, newBlock];
    setLedgerBlocks(updatedBlocks);
    syncToLocalStorage('ds_ledger_blocks', updatedBlocks);
    setDoc(doc(db, "ledger_blocks", String(newBlockIndex)), newBlock).catch(e => console.error(e));

    // 3. Update active Property owner details
    const updatedRecords = landRecords.map(r => {
      if (r.id === req.propertyId) {
        const u = {
          ...r,
          ownerName: req.buyerName,
          ownerAadhaar: req.buyerAadhaar,
          ownerAadhaarHash: calculateSHA256(req.buyerAadhaar),
          status: 'VERIFIED' as const,
          blockchainHash: computedHash, // point to new latest block
          lastUpdated: new Date().toISOString().split('T')[0]
        };
        setDoc(doc(db, "land_records", req.propertyId), serializeLandRecordForFirestore(u)).catch(e => console.error(e));
        return u;
      }
      return r;
    });
    setLandRecords(updatedRecords);
    syncToLocalStorage('ds_land_records', updatedRecords);

    // 4. Create and upload new digital mutation card certificate to Citizen's Locker
    const newLockerDoc: LockerDocument = {
      id: `DOC-${Math.floor(300 + Math.random() * 699)}`,
      propertyId: req.propertyId,
      title: `Mutation Certificate Khasra ${req.khasraNo}`,
      category: 'Mutation Certificate',
      ipfsHash: generateIPFSHash(`Mutation_Cert_Khasra_${req.khasraNo}_${newBlock.transactionId}`),
      sizeKb: 680,
      dateUploaded: new Date().toISOString().split('T')[0]
    };
    const updatedDocs = [newLockerDoc, ...lockerDocuments];
    setLockerDocuments(updatedDocs);
    syncToLocalStorage('ds_locker_documents', updatedDocs);
    setDoc(doc(db, "locker_documents", newLockerDoc.id), newLockerDoc).catch(e => console.error(e));

    return { success: true };
  };

  // OFFICER: Reject transfer request
  const rejectMutation = (requestId: string, reason: string) => {
    const req = transferRequests.find(r => r.id === requestId);
    if (!req) return { success: false, error: "Mutation request not found" };

    const updatedRequests = transferRequests.map(r => {
      if (r.id === requestId) {
        const u = { ...r, status: 'REJECTED' as const, rejectionReason: reason };
        setDoc(doc(db, "transfer_requests", requestId), u).catch(e => console.error(e));
        return u;
      }
      return r;
    });
    setTransferRequests(updatedRequests);
    syncToLocalStorage('ds_transfer_requests', updatedRequests);

    // Revert property status back to VERIFIED
    const updatedRecords = landRecords.map(r => {
      if (r.id === req.propertyId) {
        const u = { ...r, status: 'VERIFIED' as const };
        setDoc(doc(db, "land_records", req.propertyId), serializeLandRecordForFirestore(u)).catch(e => console.error(e));
        return u;
      }
      return r;
    });
    setLandRecords(updatedRecords);
    syncToLocalStorage('ds_land_records', updatedRecords);

    return { success: true };
  };

  // COURT: Raise/Add a litigation dispute on a property
  const raiseCourtDispute = (
    propertyId: string,
    caseNo: string,
    forum: string,
    plaintiff: string,
    defendant: string,
    description: string
  ) => {
    const prop = landRecords.find(p => p.id === propertyId);
    if (!prop) return { success: false, error: "Property not found" };

    const newLitigation: CourtLitigation = {
      id: `LIT-${Math.floor(600 + Math.random() * 399)}`,
      propertyId,
      khasraNo: prop.khasraNo,
      caseNo,
      forum,
      plaintiff,
      defendant,
      description,
      status: 'ACTIVE',
      dateFiled: new Date().toISOString().split('T')[0]
    };

    const updatedLit = [newLitigation, ...courtLitigations];
    setCourtLitigations(updatedLit);
    syncToLocalStorage('ds_court_litigations', updatedLit);
    setDoc(doc(db, "court_litigations", newLitigation.id), newLitigation).catch(e => console.error(e));

    // Set Khasra status to disputed
    const updatedRecords = landRecords.map(r => {
      if (r.id === propertyId) {
        const u = { 
          ...r, 
          status: 'DISPUTED' as const,
          disputeDetails: {
            caseNo,
            forum,
            description,
            dateFiled: newLitigation.dateFiled
          }
        };
        setDoc(doc(db, "land_records", propertyId), serializeLandRecordForFirestore(u)).catch(e => console.error(e));
        return u;
      }
      return r;
    });
    setLandRecords(updatedRecords);
    syncToLocalStorage('ds_land_records', updatedRecords);

    return { success: true, litigation: newLitigation };
  };

  // COURT: Lift/Resolve a litigation stay
  const resolveCourtDispute = (litigationId: string) => {
    const lit = courtLitigations.find(l => l.id === litigationId);
    if (!lit) return { success: false, error: "Litigation case not found" };

    // Mark stay resolved
    const updatedLit = courtLitigations.map(l => {
      if (l.id === litigationId) {
        const u = { ...l, status: 'RESOLVED' as const };
        setDoc(doc(db, "court_litigations", litigationId), u).catch(e => console.error(e));
        return u;
      }
      return l;
    });
    setCourtLitigations(updatedLit);
    syncToLocalStorage('ds_court_litigations', updatedLit);

    // Set Property status back to verified
    const updatedRecords = landRecords.map(r => {
      if (r.id === lit.propertyId) {
        const u = { 
          ...r, 
          status: 'VERIFIED' as const,
          disputeDetails: undefined
        };
        setDoc(doc(db, "land_records", lit.propertyId), serializeLandRecordForFirestore(u)).catch(e => console.error(e));
        return u;
      }
      return r;
    });
    setLandRecords(updatedRecords);
    syncToLocalStorage('ds_land_records', updatedRecords);

    return { success: true };
  };

  // ADMIN: Tamper with a past block (Simulated Tampering Demonstration)
  const tamperPastBlock = (blockIndex: number, tamperedField: 'buyerName' | 'salePrice', newValue: any) => {
    const updatedBlocks = ledgerBlocks.map(block => {
      if (block.index === blockIndex) {
        const updatedBlock = { ...block };
        if (tamperedField === 'buyerName') {
          updatedBlock.buyerName = newValue as string;
        } else if (tamperedField === 'salePrice') {
          updatedBlock.salePrice = Number(newValue);
        }
        setDoc(doc(db, "ledger_blocks", String(blockIndex)), updatedBlock).catch(e => console.error(e));
        return updatedBlock;
      }
      return block;
    });

    setLedgerBlocks(updatedBlocks);
    syncToLocalStorage('ds_ledger_blocks', updatedBlocks);
  };

  // CITIZEN: Submit a complaint
  const submitComplaint = (propertyId: string | undefined, category: any, description: string) => {
    const newComplaint: Complaint = {
      id: `CMP-${Math.floor(9000 + Math.random() * 900)}`,
      propertyId,
      complainantName: currentUser.fullName,
      complainantAadhaar: currentUser.aadhaarNumber,
      category,
      description,
      status: 'OPEN',
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19)
    };

    const updated = [newComplaint, ...complaints];
    setComplaints(updated);
    syncToLocalStorage('ds_complaints', updated);
    setDoc(doc(db, "complaints", newComplaint.id), newComplaint).catch(e => console.error(e));
    return { success: true, complaint: newComplaint };
  };

  // OFFICER: Resolve complaint
  const resolveComplaint = (complaintId: string, remarks: string) => {
    const updated = complaints.map(c => {
      if (c.id === complaintId) {
        const u = { ...c, status: 'RESOLVED' as const, officerRemarks: remarks };
        setDoc(doc(db, "complaints", complaintId), u).catch(e => console.error(e));
        return u;
      }
      return c;
    });
    setComplaints(updated);
    syncToLocalStorage('ds_complaints', updated);
  };

  // Check complete ledger blockchain integrity & return status log
  const checkChainIntegrity = () => {
    const integrityReports: { index: number; isValid: boolean; expectedHash: string; currentHash: string; hashChainBroken: boolean }[] = [];
    let prevHash = "0000000000000000000000000000000000000000000000000000000000000000";
    let isChainBroken = false;

    for (let i = 0; i < ledgerBlocks.length; i++) {
      const block = ledgerBlocks[i];
      
      // Calculate what the block's hash should be based on its values
      const expectedHash = hashBlock(
        block.index,
        block.previousHash,
        block.timestamp,
        block.propertyId,
        block.buyerName,
        block.sellerName,
        block.salePrice
      );

      // Verify block itself isn't tampered
      const isBlockValid = expectedHash === block.hash;
      
      // Verify linking with preceding block
      const isChainLinked = block.previousHash === prevHash;

      const reportIsValid = isBlockValid && isChainLinked && !isChainBroken;

      if (!reportIsValid) {
        isChainBroken = true;
      }

      integrityReports.push({
        index: block.index,
        isValid: reportIsValid,
        expectedHash,
        currentHash: block.hash,
        hashChainBroken: isChainBroken
      });

      prevHash = block.hash; // continue linking
    }

    return integrityReports;
  };

  return {
    landRecords,
    ledgerBlocks,
    transferRequests,
    courtLitigations,
    complaints,
    lockerDocuments,
    currentUser,
    switchUserRole,
    resetDatabase,
    submitTransferRequest,
    verifyDocument,
    verifyEsignOtp,
    approveMutation,
    rejectMutation,
    raiseCourtDispute,
    resolveCourtDispute,
    tamperPastBlock,
    submitComplaint,
    resolveComplaint,
    checkChainIntegrity,
    firebaseUser,
    loginWithGoogle,
    logoutUser
  };
}
export type DharaSetuState = ReturnType<typeof useDharaSetuState>;
