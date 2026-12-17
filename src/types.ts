export type Role = "qa_engineer" | "product_manager" | "owner";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatar?: string;
  status: "active" | "suspended";
  profile?: {
    company?: string;
    teamSize?: string;
    specialty?: string;
  };
  plan?: {
    id: string;
    name: string;
    status: "active" | "pending" | "approved" | "rejected";
    updated_at: string;
  };
  created_at?: string;
}

export interface TestStep {
  id: string;
  action: string;
  target: string;
  value?: string;
}

export interface TestScenario {
  id: string;
  title: string;
  type: "regression" | "smoke" | "api" | "ui";
  status: "success" | "failed" | "running" | "idle";
  duration: string;
  lastRun: string;
  author: string;
  steps: TestStep[];
  created_at?: string;
}

export interface BugReport {
  id: string;
  testId: string;
  title: string;
  severity: "critical" | "high" | "medium" | "low";
  screenshotUrl: string;
  status: "open" | "in_review" | "resolved";
  timestamp: string;
  created_at?: string;
}

export interface SubscriptionPlan {
  id: string;
  planName: string;
  price: number;
  currency: string;
  period: string;
  features: string[];
  testLimit: string;
  popular?: boolean;
}

export interface PurchaseRequest {
  id: string;
  planId: string;
  planName: string;
  amount: number;
  currency: string;
  status: "pending" | "approved" | "rejected";
  requestedBy: string;
  userName?: string;
  note?: string;
  created_at?: string;
}

export interface ContentItem {
  id: string;
  kind: "text" | "article" | "doc";
  title: string;
  body: string;
  status: "draft" | "published";
  created_at?: string;
}
