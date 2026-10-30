export interface User {
  id: string;
  fullName: string;
  email: string;
  isActive: boolean;
  isAdmin: boolean;
  createdAt: string;
}

export interface UserProfile {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phoneNumber: string;
    isEmailConfirmed: boolean;
    role: string;
    createdAt: string;
  }

   
export interface AdminUserDetail {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  createdAt: string;
  isActive: boolean;
  contractsCount: number;
  collaborationRequestsCount: number;
  messagesCount: number;
}
   
  export interface Contract {
    id: string;
    userId: string;
    title: string;
    status: 'Draft' | 'PendingSignature' | 'Active' | 'Completed' | 'Cancelled';
    minioObjectKey: string;
    createdAt: string;
    signedAt?: string;
    user?: UserProfile;
    userSubmittedPdfKey?: string;
    userSignatureImageKey?: string;
    userFullName?: string;

  }

   
  export interface CollaborationRequest {
    id: string;
    userId: string;
    contractId: string | null;
    webType: string;
    webDetails: string;
    status: 'Pending' | 'InProgress' | 'Approved' | 'Rejected';
    createdAt: string;
    userFullName?: string;
  }
  
  export interface Message {
    id: string;
    userId: string;
    userFullName?: string;   
    userEmail?: string;      
    parentMessageId?: string;
    content: string;
    isFromAdmin: boolean;
    isReadByUser: boolean;
    isReadByAdmin: boolean;
    createdAt: string;
  }

  export interface Thread {
    id: string; // root message id
    userId: string;
    messages: Message[];
    lastMessageAt: string;
    unreadByAdmin: boolean;
    unreadByUser: boolean;
  }
  
  export interface PagedResult<T> {
    items: T[];
    totalCount: number;
    page: number;
    pageSize: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  }

export type TabType = "overview" | "users" | "contracts" | "requests" | "messages";

export type UserTabType = "overview" | "requests" | "contracts" | "messages";