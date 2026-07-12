import { LandRecord, LedgerBlock, TransferRequest, CourtLitigation, Complaint, LockerDocument, StateStats } from './types';
import { hashBlock, generateIPFSHash, calculateSHA256 } from './utils';

export const STATE_STATS: StateStats[] = [
  {
    name: "Uttar Pradesh",
    code: "UP",
    totalRecords: 12450000,
    verifiedPercentage: 92.4,
    activeDisputes: 184500,
    pendingMutations: 34200,
    disputeHotspots: ["Gorakhpur", "Prayagraj", "Varanasi", "Kanpur"]
  },
  {
    name: "Bihar",
    code: "BR",
    totalRecords: 8940000,
    verifiedPercentage: 79.5,
    activeDisputes: 295600,
    pendingMutations: 48900,
    disputeHotspots: ["Patna", "Muzaffarpur", "Gaya", "Darbhanga"]
  },
  {
    name: "Jharkhand",
    code: "JH",
    totalRecords: 4210000,
    verifiedPercentage: 84.1,
    activeDisputes: 112000,
    pendingMutations: 19800,
    disputeHotspots: ["Ranchi", "Dhanbad", "Jamshedpur", "Hazaribagh"]
  },
  {
    name: "Madhya Pradesh",
    code: "MP",
    totalRecords: 9850000,
    verifiedPercentage: 89.8,
    activeDisputes: 89400,
    pendingMutations: 21500,
    disputeHotspots: ["Indore", "Jabalpur", "Gwalior", "Bhopal"]
  },
  {
    name: "Rajasthan",
    code: "RJ",
    totalRecords: 7820000,
    verifiedPercentage: 91.2,
    activeDisputes: 72100,
    pendingMutations: 14600,
    disputeHotspots: ["Jaipur", "Jodhpur", "Kota", "Alwar"]
  },
  {
    name: "Chhattisgarh",
    code: "CG",
    totalRecords: 3840000,
    verifiedPercentage: 86.5,
    activeDisputes: 64500,
    pendingMutations: 11300,
    disputeHotspots: ["Raipur", "Bilaspur", "Durg", "Bastar"]
  }
];

// Seed 15-20 properties with precise latitudes and longitudes
export const SEED_LAND_RECORDS: LandRecord[] = [
  // Uttar Pradesh Properties (Center Gorakhpur Area: 26.7588, 83.3697)
  {
    id: "DS-UP-10021",
    khasraNo: "124-A",
    khataNo: "88/2",
    areaSqMtr: 1450,
    ownerName: "Rajesh Kumar Yadav",
    ownerAadhaar: "453289012435",
    ownerAadhaarHash: calculateSHA256("453289012435"),
    state: "Uttar Pradesh",
    district: "Gorakhpur",
    village: "Pipraich",
    status: "VERIFIED",
    blockchainHash: "0xe567b4c8d9e210fa1456a7c3b4e5f6e7d8c9a10b11c12d13e14f15a16b17c18d",
    lastUpdated: "2026-06-15",
    latitude: 26.7588,
    longitude: 83.3697,
    boundaryCoordinates: [
      [26.7585, 83.3694],
      [26.7591, 83.3694],
      [26.7591, 83.3700],
      [26.7585, 83.3700]
    ]
  },
  {
    id: "DS-UP-10022",
    khasraNo: "124-B",
    khataNo: "88/2",
    areaSqMtr: 980,
    ownerName: "Devendra Pratap Singh",
    ownerAadhaar: "918234762341",
    ownerAadhaarHash: calculateSHA256("918234762341"),
    state: "Uttar Pradesh",
    district: "Gorakhpur",
    village: "Pipraich",
    status: "VERIFIED",
    blockchainHash: "0x442adfb9801ceecf822188fa6c63b4e5f6e7d8c9a10b11c12d13e14f15a16b17",
    lastUpdated: "2026-04-10",
    latitude: 26.7610,
    longitude: 83.3712,
    boundaryCoordinates: [
      [26.7607, 83.3709],
      [26.7613, 83.3709],
      [26.7613, 83.3715],
      [26.7607, 83.3715]
    ]
  },
  {
    id: "DS-UP-10023",
    khasraNo: "245",
    khataNo: "412",
    areaSqMtr: 2500,
    ownerName: "Ram Narayan Singh",
    ownerAadhaar: "234511223344",
    ownerAadhaarHash: calculateSHA256("234511223344"),
    state: "Uttar Pradesh",
    district: "Varanasi",
    village: "Sarnath",
    status: "DISPUTED",
    blockchainHash: "0x9183abcf21d8c9a10b11c12d13e14f15a16b17ce567b4c8d9e210fa1456a7c3b",
    lastUpdated: "2026-02-18",
    latitude: 25.3762,
    longitude: 83.0227,
    boundaryCoordinates: [
      [25.3758, 83.0223],
      [25.3766, 83.0223],
      [25.3766, 83.0231],
      [25.3758, 83.0231]
    ],
    disputeDetails: {
      caseNo: "STAY-8821/2026",
      forum: "Varanasi Civil Revenue Court",
      description: "Family succession claim active. Legal stay issued blocking all land mutations.",
      dateFiled: "2026-02-15"
    }
  },
  {
    id: "DS-UP-10024",
    khasraNo: "90/P",
    khataNo: "115",
    areaSqMtr: 4200,
    ownerName: "Shiv Prasad Maurya",
    ownerAadhaar: "556677889900",
    ownerAadhaarHash: calculateSHA256("556677889900"),
    state: "Uttar Pradesh",
    district: "Varanasi",
    village: "Sarnath",
    status: "VERIFIED",
    blockchainHash: "0xb4c8d9e210fa1456a7c3b4e5f6e7d8c9a10b11c12d13e14f15a16b17c18d1234",
    lastUpdated: "2026-05-12",
    latitude: 25.3785,
    longitude: 83.0245,
    boundaryCoordinates: [
      [25.3780, 83.0240],
      [25.3790, 83.0240],
      [25.3790, 83.0250],
      [25.3780, 83.0250]
    ]
  },

  // Bihar Properties (Center Patna Area: 25.5941, 85.1376)
  {
    id: "DS-BR-20031",
    khasraNo: "305-B",
    khataNo: "41/1",
    areaSqMtr: 780,
    ownerName: "Manoj Prasad Singh",
    ownerAadhaar: "112233445566",
    ownerAadhaarHash: calculateSHA256("112233445566"),
    state: "Bihar",
    district: "Patna",
    village: "Phulwari Sharif",
    status: "VERIFIED",
    blockchainHash: "0x4a7e9d0c1b2a3f4e5d6c7b8a9f0e1d2c3b4a5f6e7d8c9b0a1f2e3d4c5b6a7f8e",
    lastUpdated: "2026-05-20",
    latitude: 25.5788,
    longitude: 85.0712,
    boundaryCoordinates: [
      [25.5784, 85.0708],
      [25.5792, 85.0708],
      [25.5792, 85.0716],
      [25.5784, 85.0716]
    ]
  },
  {
    id: "DS-BR-20032",
    khasraNo: "305-C",
    khataNo: "41/1",
    areaSqMtr: 1100,
    ownerName: "Chandreshwar Yadav",
    ownerAadhaar: "445566778899",
    ownerAadhaarHash: calculateSHA256("445566778899"),
    state: "Bihar",
    district: "Patna",
    village: "Phulwari Sharif",
    status: "DISPUTED",
    blockchainHash: "0x12d13e14f15a16b17c18de567b4c8d9e210fa1456a7c3b4e5f6e7d8c9a10b11c",
    lastUpdated: "2026-01-20",
    latitude: 25.5800,
    longitude: 85.0730,
    boundaryCoordinates: [
      [25.5795, 85.0725],
      [25.5805, 85.0725],
      [25.5805, 85.0735],
      [25.5795, 85.0735]
    ],
    disputeDetails: {
      caseNo: "LCR-1049/2025",
      forum: "Patna Civil Revenue Sub-Divisional Court",
      description: "Boundary dispute filed by neighbor Rajesh Kumar. Allegation of overlapping fence.",
      dateFiled: "2025-11-04"
    }
  },
  {
    id: "DS-BR-20033",
    khasraNo: "11",
    khataNo: "882",
    areaSqMtr: 5400,
    ownerName: "Ganga Sharan Mishra",
    ownerAadhaar: "667788990011",
    ownerAadhaarHash: calculateSHA256("667788990011"),
    state: "Bihar",
    district: "Gaya",
    village: "Bodh Gaya",
    status: "VERIFIED",
    blockchainHash: "0xe7d8c9a10b11c12d13e14f15a16b17c18de567b4c8d9e210fa1456a7c3b4e5f6",
    lastUpdated: "2026-06-02",
    latitude: 24.6961,
    longitude: 84.9913,
    boundaryCoordinates: [
      [24.6955, 84.9907],
      [24.6967, 84.9907],
      [24.6967, 84.9919],
      [24.6955, 84.9919]
    ]
  },

  // Jharkhand Properties (Center Ranchi Area: 23.3441, 85.3096)
  {
    id: "DS-JH-30041",
    khasraNo: "77/P",
    khataNo: "109",
    areaSqMtr: 2500,
    ownerName: "Sushma Soreng",
    ownerAadhaar: "789012345678",
    ownerAadhaarHash: calculateSHA256("789012345678"),
    state: "Jharkhand",
    district: "Ranchi",
    village: "Namkum",
    status: "MUTATION_PENDING",
    blockchainHash: "0x8c9a10b11c12d13e14f15a16b17c18de567b4c8d9e210fa1456a7c3b4e5f6e7d",
    lastUpdated: "2026-07-01",
    latitude: 23.3344,
    longitude: 85.3792,
    boundaryCoordinates: [
      [23.3340, 85.3788],
      [23.3348, 85.3788],
      [23.3348, 85.3796],
      [23.3340, 85.3796]
    ]
  },
  {
    id: "DS-JH-30042",
    khasraNo: "123",
    khataNo: "55",
    areaSqMtr: 1850,
    ownerName: "Birsa Munda Jr.",
    ownerAadhaar: "345678901234",
    ownerAadhaarHash: calculateSHA256("345678901234"),
    state: "Jharkhand",
    district: "Ranchi",
    village: "Namkum",
    status: "VERIFIED",
    blockchainHash: "0xfa1456a7c3b4e5f6e7d8c9a10b11c12d13e14f15a16b17c18de567b4c8d9e210",
    lastUpdated: "2026-05-15",
    latitude: 23.3370,
    longitude: 85.3810,
    boundaryCoordinates: [
      [23.3365, 85.3805],
      [23.3375, 85.3805],
      [23.3375, 85.3815],
      [23.3365, 85.3815]
    ]
  },

  // Madhya Pradesh Properties (Center Jabalpur: 23.1608, 79.9378)
  {
    id: "DS-MP-40051",
    khasraNo: "451",
    khataNo: "33",
    areaSqMtr: 12000,
    ownerName: "Devendra Pratap Singh",
    ownerAadhaar: "918234762341",
    ownerAadhaarHash: calculateSHA256("918234762341"),
    state: "Madhya Pradesh",
    district: "Jabalpur",
    village: "Shahpura",
    status: "VERIFIED",
    blockchainHash: "0xf15a16b17c18d8c9a10b11c12d13e14f15a16b17ce567b4c8d9e210fa1456a7c",
    lastUpdated: "2026-04-10",
    latitude: 23.1310,
    longitude: 79.7610,
    boundaryCoordinates: [
      [23.1300, 79.7600],
      [23.1320, 79.7600],
      [23.1320, 79.7620],
      [23.1300, 79.7620]
    ]
  },
  {
    id: "DS-MP-40052",
    khasraNo: "452",
    khataNo: "33",
    areaSqMtr: 8900,
    ownerName: "Devendra Pratap Singh",
    ownerAadhaar: "918234762341",
    ownerAadhaarHash: calculateSHA256("918234762341"),
    state: "Madhya Pradesh",
    district: "Jabalpur",
    village: "Shahpura",
    status: "VERIFIED",
    blockchainHash: "0x8fa16b17ce567b4c8d9e210fa1456a7cf15a16b17c18d8c9a10b11c12d13e14f1",
    lastUpdated: "2026-04-10",
    latitude: 23.1340,
    longitude: 79.7640,
    boundaryCoordinates: [
      [23.1330, 79.7630],
      [23.1350, 79.7630],
      [23.1350, 79.7650],
      [23.1330, 79.7650]
    ]
  },

  // Rajasthan Properties (Center Jodhpur: 26.2389, 73.0243)
  {
    id: "DS-RJ-50061",
    khasraNo: "912-C",
    khataNo: "152/4",
    areaSqMtr: 3100,
    ownerName: "Bhairon Singh Shekhawat",
    ownerAadhaar: "901234567890",
    ownerAadhaarHash: calculateSHA256("901234567890"),
    state: "Rajasthan",
    district: "Jodhpur",
    village: "Luni",
    status: "LOCKED",
    blockchainHash: "0x9f0e1d2c3b4a5f6e7d8c9b0a1f2e3d4c5b6a7f8ee567b4c8d9e210fa1456a7c3",
    lastUpdated: "2026-06-30",
    latitude: 26.0961,
    longitude: 73.0180,
    boundaryCoordinates: [
      [26.0955, 73.0175],
      [26.0967, 73.0175],
      [26.0967, 73.0185],
      [26.0955, 73.0185]
    ]
  },
  {
    id: "DS-RJ-50062",
    khasraNo: "44",
    khataNo: "91",
    areaSqMtr: 1540,
    ownerName: "Vasundhara Raje Vyas",
    ownerAadhaar: "123412341234",
    ownerAadhaarHash: calculateSHA256("123412341234"),
    state: "Rajasthan",
    district: "Jodhpur",
    village: "Luni",
    status: "VERIFIED",
    blockchainHash: "0xc8d9e210fa1456a7c3b4e5f6e7d8c9a10b11c12d13e14f15a16b17c18e567b4",
    lastUpdated: "2026-07-04",
    latitude: 26.0980,
    longitude: 73.0200,
    boundaryCoordinates: [
      [26.0975, 73.0195],
      [26.0985, 73.0195],
      [26.0985, 73.0205],
      [26.0975, 73.0205]
    ]
  },

  // Chhattisgarh Properties (Center Raipur: 21.2514, 81.6296)
  {
    id: "DS-CG-60071",
    khasraNo: "54",
    khataNo: "12",
    areaSqMtr: 850,
    ownerName: "Anjali Toppo",
    ownerAadhaar: "778899112233",
    ownerAadhaarHash: calculateSHA256("778899112233"),
    state: "Chhattisgarh",
    district: "Raipur",
    village: "Arang",
    status: "VERIFIED",
    blockchainHash: "0x7b8a9f0e1d2c3b4a5f6e7d8c9b0a1f2e3d4c5b6a7f8ee5c8d9e210fa1456a73c",
    lastUpdated: "2026-07-09",
    latitude: 21.2005,
    longitude: 81.9682,
    boundaryCoordinates: [
      [21.1999, 81.9676],
      [21.2011, 81.9676],
      [21.2011, 81.9688],
      [21.1999, 81.9688]
    ]
  },
  {
    id: "DS-CG-60072",
    khasraNo: "55",
    khataNo: "12",
    areaSqMtr: 920,
    ownerName: "Hemant Toppo",
    ownerAadhaar: "889900112233",
    ownerAadhaarHash: calculateSHA256("889900112233"),
    state: "Chhattisgarh",
    district: "Raipur",
    village: "Arang",
    status: "VERIFIED",
    blockchainHash: "0xf2e3d4c5b6a7f8ee5c8d9e210fa1456a73c7b8a9f0e1d2c3b4a5f6e7d8c9b0a1",
    lastUpdated: "2026-07-09",
    latitude: 21.2025,
    longitude: 81.9702,
    boundaryCoordinates: [
      [21.2019, 81.9696],
      [21.2031, 81.9696],
      [21.2031, 81.9708],
      [21.2019, 81.9708]
    ]
  }
];

// Seed initial immutable ledger blocks
export const SEED_LEDGER_BLOCKS: LedgerBlock[] = [
  {
    index: 1,
    previousHash: "0000000000000000000000000000000000000000000000000000000000000000",
    timestamp: "2026-04-10 10:15:30 IST",
    transactionId: "TX-100222",
    propertyId: "DS-UP-10022",
    khasraNo: "124-B",
    sellerName: "Yashwant Pratap Singh",
    buyerName: "Devendra Pratap Singh",
    buyerAadhaar: "918234762341",
    salePrice: 2200000,
    stampDuty: 154000,
    hash: hashBlock(1, "0000000000000000000000000000000000000000000000000000000000000000", "2026-04-10 10:15:30 IST", "DS-UP-10022", "Devendra Pratap Singh", "Yashwant Pratap Singh", 2200000),
    remarks: "Bando-basti Settlement partition registration approved by registrar."
  },
  {
    index: 2,
    previousHash: hashBlock(1, "0000000000000000000000000000000000000000000000000000000000000000", "2026-04-10 10:15:30 IST", "DS-UP-10022", "Devendra Pratap Singh", "Yashwant Pratap Singh", 2200000),
    timestamp: "2026-05-20 09:12:30 IST",
    transactionId: "TX-200311",
    propertyId: "DS-BR-20031",
    khasraNo: "305-B",
    sellerName: "Ram Narayan Singh",
    buyerName: "Manoj Prasad Singh",
    buyerAadhaar: "112233445566",
    salePrice: 780000,
    stampDuty: 54600,
    hash: "", // will be generated dynamically or pre-hashed
    remarks: "Mutual partition mutation registered by Patna SDM."
  },
  {
    index: 3,
    previousHash: "", // filled in dynamically in DB state init
    timestamp: "2026-06-15 11:34:02 IST",
    transactionId: "TX-100211",
    propertyId: "DS-UP-10021",
    khasraNo: "124-A",
    sellerName: "Omprakash Yadav",
    buyerName: "Rajesh Kumar Yadav",
    buyerAadhaar: "453289012435",
    salePrice: 1450000,
    stampDuty: 101500,
    hash: "",
    remarks: "Registry executed. eSign verified via digital token. Gorakhpur SDM lock checked successfully."
  }
];

// Set up correct hash chain for the preloaded blocks
const b1Hash = SEED_LEDGER_BLOCKS[0].hash;
SEED_LEDGER_BLOCKS[1].previousHash = b1Hash;
SEED_LEDGER_BLOCKS[1].hash = hashBlock(2, b1Hash, SEED_LEDGER_BLOCKS[1].timestamp, SEED_LEDGER_BLOCKS[1].propertyId, SEED_LEDGER_BLOCKS[1].buyerName, SEED_LEDGER_BLOCKS[1].sellerName, SEED_LEDGER_BLOCKS[1].salePrice);

const b2Hash = SEED_LEDGER_BLOCKS[1].hash;
SEED_LEDGER_BLOCKS[2].previousHash = b2Hash;
SEED_LEDGER_BLOCKS[2].hash = hashBlock(3, b2Hash, SEED_LEDGER_BLOCKS[2].timestamp, SEED_LEDGER_BLOCKS[2].propertyId, SEED_LEDGER_BLOCKS[2].buyerName, SEED_LEDGER_BLOCKS[2].sellerName, SEED_LEDGER_BLOCKS[2].salePrice);


export const SEED_TRANSFER_REQUESTS: TransferRequest[] = [
  {
    id: "TR-88121",
    propertyId: "DS-JH-30041",
    khasraNo: "77/P",
    sellerName: "Vijay Soreng",
    sellerAadhaar: "554433221100",
    buyerName: "Sushma Soreng",
    buyerAadhaar: "789012345678",
    salePrice: 2500000,
    stampDuty: 175000,
    documentName: "Namkum_SaleDeed_Soreng.pdf",
    documentIpfsHash: generateIPFSHash("Namkum_SaleDeed_Soreng.pdf"),
    documentVerified: false,
    status: 'PENDING_DOCUMENT_VERIFICATION',
    timestamp: "2026-07-01 14:21:55"
  },
  {
    id: "TR-88122",
    propertyId: "DS-MP-40051",
    khasraNo: "451",
    sellerName: "Devendra Pratap Singh",
    sellerAadhaar: "918234762341",
    buyerName: "Siddharth Chouhan",
    buyerAadhaar: "223344556677",
    salePrice: 6500000,
    stampDuty: 455000,
    documentName: "Jabalpur_Deed_Shahpura_451.pdf",
    documentIpfsHash: generateIPFSHash("Jabalpur_Deed_Shahpura_451.pdf"),
    documentVerified: true,
    status: 'PENDING_OTP_ESIGN',
    timestamp: "2026-07-10 11:04:22",
    otpCode: "4491"
  }
];

export const SEED_COURT_LITIGATIONS: CourtLitigation[] = [
  {
    id: "LIT-501",
    propertyId: "DS-UP-10023",
    khasraNo: "245",
    caseNo: "STAY-8821/2026",
    forum: "Varanasi Civil Revenue Court",
    plaintiff: "Harish Prasad Singh",
    defendant: "Ram Narayan Singh",
    description: "Partition claim. Partition deeds executed in 1994 were unregistered. Family succession hold active.",
    status: "ACTIVE",
    dateFiled: "2026-02-15"
  },
  {
    id: "LIT-502",
    propertyId: "DS-BR-20032",
    khasraNo: "305-C",
    caseNo: "LCR-1049/2025",
    forum: "Patna Civil Revenue Sub-Divisional Court",
    plaintiff: "Rajesh Kumar",
    defendant: "Chandreshwar Yadav",
    description: "Overlapping boundary. Encroachment of 2.5 decimals claimed by Khasra 305-D adjacent owner.",
    status: "ACTIVE",
    dateFiled: "2025-11-04"
  }
];

export const SEED_COMPLAINTS: Complaint[] = [
  {
    id: "CMP-9001",
    propertyId: "DS-UP-10023",
    complainantName: "Harish Prasad Singh",
    complainantAadhaar: "889977665544",
    category: "Fraudulent Double Registry",
    description: "Current owner has listed the land for mutation sandbox transfer despite active court dispute STAY-8821/2026.",
    status: "OPEN",
    timestamp: "2026-07-01 10:22:15"
  }
];

export const SEED_LOCKER_DOCUMENTS: LockerDocument[] = [
  {
    id: "DOC-201",
    propertyId: "DS-UP-10021",
    title: "Sale Deed Pipraich 124-A",
    category: "Sale Deed",
    ipfsHash: "QmYwAPz29jRWhvRNoT7Y3g4m2f_Yadav_Deed_124A",
    sizeKb: 1450,
    dateUploaded: "2026-06-15"
  },
  {
    id: "DOC-202",
    propertyId: "DS-UP-10021",
    title: "UP Revenue Map 124-A (Bhu-Naksha)",
    category: "Land Map (Naksha)",
    ipfsHash: "QmS3gA_UPNaksha_Pipraich_124A",
    sizeKb: 2890,
    dateUploaded: "2026-06-16"
  }
];
