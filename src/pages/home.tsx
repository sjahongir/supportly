import { useState, useMemo } from "react";
import { 
  LayoutDashboard, 
  Ticket as TicketIcon, 
  User as UserIcon, 
  Settings as SettingsIcon, 
  Plus, 
  Search, 
  MoreHorizontal, 
  MessageSquare, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  ChevronLeft,
  Send,
  UserCircle,
  Mail,
  Calendar,
  Menu
} from "lucide-react";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { 
  Badge 
} from "@/components/ui/badge";
import { 
  Button 
} from "@/components/ui/button";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from "@/components/ui/dialog";
import { 
  Input 
} from "@/components/ui/input";
import { 
  Textarea 
} from "@/components/ui/textarea";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { 
  Avatar, 
  AvatarFallback, 
  AvatarImage 
} from "@/components/ui/avatar";
import { 
  Tabs, 
  TabsList, 
  TabsTrigger 
} from "@/components/ui/tabs";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

// --- Types ---

type Status = "Open" | "In Progress" | "Resolved" | "Closed";
type Priority = "Low" | "Medium" | "High" | "Urgent";
type Category = "Technical" | "Billing" | "General" | "Feature Request";

interface Message {
  id: string;
  sender: {
    name: string;
    role: "Support" | "Customer";
    avatar?: string;
  };
  content: string;
  timestamp: string;
}

interface Ticket {
  id: string;
  subject: string;
  status: Status;
  priority: Priority;
  category: Category;
  description: string;
  customer: {
    name: string;
    email: string;
    avatar?: string;
  };
  assignedTo: {
    name: string;
    avatar?: string;
  } | null;
  created: string;
  messages: Message[];
}

type View = "dashboard" | "all-tickets" | "my-tickets" | "settings";

// --- Mock Data ---

const MOCK_TICKETS: Ticket[] = [
  {
    id: "T-1001",
    subject: "Cannot access billing dashboard",
    status: "Open",
    priority: "High",
    category: "Billing",
    description: "I'm trying to update my credit card information but the billing page keeps returning a 500 error.",
    customer: {
      name: "Alex Johnson",
      email: "alex.j@example.com",
    },
    assignedTo: null,
    created: "2024-03-10T09:30:00Z",
    messages: [
      {
        id: "m1",
        sender: { name: "Alex Johnson", role: "Customer" },
        content: "I'm trying to update my credit card information but the billing page keeps returning a 500 error. Can you help?",
        timestamp: "2024-03-10T09:30:00Z"
      }
    ]
  },
  {
    id: "T-1002",
    subject: "Feature request: Dark mode for mobile app",
    status: "In Progress",
    priority: "Low",
    category: "Feature Request",
    description: "It would be great if the mobile app supported dark mode. It's quite bright at night.",
    customer: {
      name: "Sarah Miller",
      email: "sarah.m@example.com",
    },
    assignedTo: {
      name: "Leo Garcia",
    },
    created: "2024-03-09T14:15:00Z",
    messages: [
      {
        id: "m2",
        sender: { name: "Sarah Miller", role: "Customer" },
        content: "It would be great if the mobile app supported dark mode. It's quite bright at night.",
        timestamp: "2024-03-09T14:15:00Z"
      },
      {
        id: "m3",
        sender: { name: "Leo Garcia", role: "Support" },
        content: "Thanks for the suggestion, Sarah! I've passed this on to our product team. They're actually working on this right now.",
        timestamp: "2024-03-09T16:00:00Z"
      }
    ]
  },
  {
    id: "T-1003",
    subject: "API Integration failing with timeout",
    status: "In Progress",
    priority: "Urgent",
    category: "Technical",
    description: "Our production API calls are timing out when requesting large datasets. This is affecting our core service.",
    customer: {
      name: "Tech Solutions Inc.",
      email: "dev@techsolutions.com",
    },
    assignedTo: {
      name: "Jordan Smith",
    },
    created: "2024-03-11T08:00:00Z",
    messages: [
      {
        id: "m4",
        sender: { name: "Tech Solutions Inc.", role: "Customer" },
        content: "Our production API calls are timing out when requesting large datasets. This is affecting our core service. We need an urgent fix.",
        timestamp: "2024-03-11T08:00:00Z"
      },
      {
        id: "m5",
        sender: { name: "Jordan Smith", role: "Support" },
        content: "I've escalated this to our engineering team. We are investigating the database load that might be causing these timeouts.",
        timestamp: "2024-03-11T08:45:00Z"
      }
    ]
  },
  {
    id: "T-1004",
    subject: "Question about enterprise pricing",
    status: "Resolved",
    priority: "Medium",
    category: "General",
    description: "We are interested in moving to the Enterprise plan. What are the key differences compared to Pro?",
    customer: {
      name: "Robert Chen",
      email: "robert@globalcorp.com",
    },
    assignedTo: {
      name: "Emma Wilson",
    },
    created: "2024-03-08T11:20:00Z",
    messages: [
      {
        id: "m6",
        sender: { name: "Robert Chen", role: "Customer" },
        content: "We are interested in moving to the Enterprise plan. What are the key differences compared to Pro?",
        timestamp: "2024-03-08T11:20:00Z"
      },
      {
        id: "m7",
        sender: { name: "Emma Wilson", role: "Support" },
        content: "Hi Robert! I've sent you a detailed PDF comparing the plans. The main differences are custom SSO, dedicated support, and unlimited storage.",
        timestamp: "2024-03-08T13:10:00Z"
      },
      {
        id: "m8",
        sender: { name: "Robert Chen", role: "Customer" },
        content: "Thanks Emma, that's exactly what I needed. We'll review it and get back to you.",
        timestamp: "2024-03-08T14:00:00Z"
      }
    ]
  },
  {
    id: "T-1005",
    subject: "Login loop on Chrome for Mac",
    status: "In Progress",
    priority: "High",
    category: "Technical",
    description: "I enter my credentials, it redirects to dashboard, then immediately back to login page. Only happening on Chrome.",
    customer: {
      name: "Lisa Wong",
      email: "lisa.w@example.com",
    },
    assignedTo: {
      name: "Jordan Smith",
    },
    created: "2024-03-11T10:45:00Z",
    messages: [
      {
        id: "m9",
        sender: { name: "Lisa Wong", role: "Customer" },
        content: "I enter my credentials, it redirects to dashboard, then immediately back to login page. Only happening on Chrome.",
        timestamp: "2024-03-11T10:45:00Z"
      }
    ]
  },
  {
    id: "T-1006",
    subject: "Incorrect invoice for February",
    status: "Closed",
    priority: "Medium",
    category: "Billing",
    description: "I was charged twice for the monthly subscription in February. Please refund one of the charges.",
    customer: {
      name: "David Brown",
      email: "david.b@example.com",
    },
    assignedTo: {
      name: "Emma Wilson",
    },
    created: "2024-03-05T09:00:00Z",
    messages: [
      {
        id: "m10",
        sender: { name: "David Brown", role: "Customer" },
        content: "I was charged twice for the monthly subscription in February. Please refund one of the charges.",
        timestamp: "2024-03-05T09:00:00Z"
      },
      {
        id: "m11",
        sender: { name: "Emma Wilson", role: "Support" },
        content: "Apologies for the error, David. I've processed the refund for the duplicate charge. It should appear in your account within 3-5 business days.",
        timestamp: "2024-03-05T11:30:00Z"
      }
    ]
  }
];

// --- Components ---

const StatusBadge = ({ status }: { status: Status }) => {
  const variants: Record<Status, string> = {
    "Open": "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 border-blue-200 dark:border-blue-800",
    "In Progress": "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400 border-yellow-200 dark:border-yellow-800",
    "Resolved": "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 border-green-200 dark:border-green-800",
    "Closed": "bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400 border-gray-200 dark:border-gray-800",
  };
  
  return (
    <Badge variant="outline" className={cn("font-medium", variants[status])}>
      {status}
    </Badge>
  );
};

const PriorityBadge = ({ priority }: { priority: Priority }) => {
  const variants: Record<Priority, string> = {
    "Low": "bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400 border-gray-200 dark:border-gray-800",
    "Medium": "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 border-blue-200 dark:border-blue-800",
    "High": "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400 border-orange-200 dark:border-orange-800",
    "Urgent": "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 border-red-200 dark:border-red-800",
  };
  
  return (
    <Badge variant="outline" className={cn("font-medium", variants[priority])}>
      {priority}
    </Badge>
  );
};

export function HomePage() {
  const [view, setView] = useState<View>("dashboard");
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>("All");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [replyText, setReplyText] = useState("");

  const selectedTicket = useMemo(() => 
    MOCK_TICKETS.find(t => t.id === selectedTicketId), 
    [selectedTicketId]
  );

  const filteredTickets = useMemo(() => {
    let tickets = MOCK_TICKETS;
    if (view === "my-tickets") {
      tickets = tickets.filter(t => t.assignedTo?.name === "Jordan Smith"); // Assuming current user is Jordan
    }
    if (filter !== "All") {
      tickets = tickets.filter(t => t.status === filter);
    }
    return tickets;
  }, [view, filter]);

  const stats = {
    open: MOCK_TICKETS.filter(t => t.status === "Open").length,
    inProgress: MOCK_TICKETS.filter(t => t.status === "In Progress").length,
    resolvedToday: 2, // Mock stat
    avgResponse: "1.2h" // Mock stat
  };

  const handleTicketClick = (id: string) => {
    setSelectedTicketId(id);
  };

  const handleBack = () => {
    setSelectedTicketId(null);
  };

  const handleSendReply = () => {
    if (!replyText.trim()) return;
    toast.success("Reply sent successfully");
    setReplyText("");
  };

  const handleCreateTicket = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Ticket created successfully");
    setIsCreateModalOpen(false);
  };

  const SidebarContent = () => (
    <>
      <div className="p-6 border-b">
        <div className="flex items-center gap-2 font-bold text-xl tracking-tight">
          <div className="h-8 w-8 bg-primary rounded-lg flex items-center justify-center text-primary-foreground">
            <TicketIcon className="h-5 w-5" />
          </div>
          <span>Supportly</span>
        </div>
      </div>
      <nav className="flex-1 p-4 space-y-1">
        <Button 
          variant={view === "dashboard" && !selectedTicketId ? "secondary" : "ghost"} 
          className="w-full justify-start gap-3"
          onClick={() => { setView("dashboard"); setSelectedTicketId(null); }}
        >
          <LayoutDashboard className="h-4 w-4" />
          Dashboard
        </Button>
        <Button 
          variant={view === "all-tickets" ? "secondary" : "ghost"} 
          className="w-full justify-start gap-3"
          onClick={() => { setView("all-tickets"); setSelectedTicketId(null); }}
        >
          <TicketIcon className="h-4 w-4" />
          All Tickets
        </Button>
        <Button 
          variant={view === "my-tickets" ? "secondary" : "ghost"} 
          className="w-full justify-start gap-3"
          onClick={() => { setView("my-tickets"); setSelectedTicketId(null); }}
        >
          <UserIcon className="h-4 w-4" />
          My Tickets
        </Button>
        <Button 
          variant={view === "settings" ? "secondary" : "ghost"} 
          className="w-full justify-start gap-3"
          onClick={() => { setView("settings"); setSelectedTicketId(null); }}
        >
          <SettingsIcon className="h-4 w-4" />
          Settings
        </Button>
      </nav>
      <div className="p-4 border-t">
        <div className="flex items-center gap-3 px-2 py-1.5">
          <Avatar className="h-9 w-9 border">
            <AvatarImage src="https://api.dicebear.com/7.x/avataaars/svg?seed=Jordan" />
            <AvatarFallback>JS</AvatarFallback>
          </Avatar>
          <div className="flex flex-col">
            <span className="text-sm font-medium">Jordan Smith</span>
            <span className="text-xs text-muted-foreground">Support Lead</span>
          </div>
        </div>
      </div>
    </>
  );

  const renderDashboard = () => (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Open Tickets</CardTitle>
            <AlertCircle className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.open}</div>
            <p className="text-xs text-muted-foreground">+2 from yesterday</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">In Progress</CardTitle>
            <Clock className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.inProgress}</div>
            <p className="text-xs text-muted-foreground">-1 from yesterday</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Resolved Today</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.resolvedToday}</div>
            <p className="text-xs text-muted-foreground">+5% from last week</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Response Time</CardTitle>
            <MessageSquare className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.avgResponse}</div>
            <p className="text-xs text-muted-foreground">-15m from last month</p>
          </CardContent>
        </Card>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-xl font-semibold">Recent Tickets</h2>
          <Badge variant="secondary" className="rounded-full">{MOCK_TICKETS.length}</Badge>
        </div>
        <div className="flex items-center gap-2">
          <Tabs defaultValue="All" onValueChange={setFilter} className="w-[400px]">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="All">All</TabsTrigger>
              <TabsTrigger value="Open">Open</TabsTrigger>
              <TabsTrigger value="In Progress">Active</TabsTrigger>
              <TabsTrigger value="Resolved">Done</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[100px]">ID</TableHead>
              <TableHead>Subject</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Priority</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead className="hidden md:table-cell">Created</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredTickets.map((ticket) => (
              <TableRow 
                key={ticket.id} 
                className="cursor-pointer hover:bg-muted/50"
                onClick={() => handleTicketClick(ticket.id)}
              >
                <TableCell className="font-mono text-xs text-muted-foreground">{ticket.id}</TableCell>
                <TableCell className="font-medium">
                  <div className="flex flex-col">
                    <span>{ticket.subject}</span>
                    <span className="text-xs text-muted-foreground md:hidden">{ticket.category}</span>
                  </div>
                </TableCell>
                <TableCell><StatusBadge status={ticket.status} /></TableCell>
                <TableCell><PriorityBadge priority={ticket.priority} /></TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Avatar className="h-6 w-6">
                      <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${ticket.customer.name}`} />
                      <AvatarFallback>{ticket.customer.name[0]}</AvatarFallback>
                    </Avatar>
                    <span className="hidden sm:inline">{ticket.customer.name}</span>
                  </div>
                </TableCell>
                <TableCell className="hidden md:table-cell text-muted-foreground text-sm">
                  {new Date(ticket.created).toLocaleDateString()}
                </TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                      <Button variant="ghost" size="icon">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Actions</DropdownMenuLabel>
                      <DropdownMenuItem onClick={() => handleTicketClick(ticket.id)}>View Details</DropdownMenuItem>
                      <DropdownMenuItem>Assign to me</DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem className="text-red-600">Close Ticket</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );

  const renderTicketDetail = () => {
    if (!selectedTicket) return null;

    return (
      <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="sm" onClick={handleBack} className="gap-2">
            <ChevronLeft className="h-4 w-4" />
            Back to list
          </Button>
          <div className="flex gap-2">
            <Button variant="outline" size="sm">Assign to me</Button>
            <Button variant="outline" size="sm" className="text-red-600 hover:text-red-700">Close Ticket</Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader className="pb-4">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <span className="font-mono">{selectedTicket.id}</span>
                      <span>•</span>
                      <span>{selectedTicket.category}</span>
                    </div>
                    <CardTitle className="text-2xl">{selectedTicket.subject}</CardTitle>
                  </div>
                  <div className="flex gap-2">
                    <StatusBadge status={selectedTicket.status} />
                    <PriorityBadge priority={selectedTicket.priority} />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground leading-relaxed">
                  {selectedTicket.description}
                </p>
              </CardContent>
            </Card>

            <div className="space-y-4">
              <h3 className="font-semibold text-lg flex items-center gap-2">
                <MessageSquare className="h-5 w-5" />
                Conversation
              </h3>
              
              <div className="space-y-4">
                {selectedTicket.messages.map((msg) => (
                  <div 
                    key={msg.id} 
                    className={cn(
                      "flex gap-3 max-w-[85%]",
                      msg.sender.role === "Support" ? "ml-auto flex-row-reverse" : ""
                    )}
                  >
                    <Avatar className="h-8 w-8 shrink-0">
                      <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${msg.sender.name}`} />
                      <AvatarFallback>{msg.sender.name[0]}</AvatarFallback>
                    </Avatar>
                    <div className={cn(
                      "space-y-1",
                      msg.sender.role === "Support" ? "items-end" : ""
                    )}>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground px-1">
                        <span className="font-medium text-foreground">{msg.sender.name}</span>
                        <span>•</span>
                        <span>{new Date(msg.timestamp).toLocaleString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                      <div className={cn(
                        "rounded-2xl px-4 py-2 text-sm",
                        msg.sender.role === "Support" 
                          ? "bg-primary text-primary-foreground rounded-tr-none" 
                          : "bg-muted rounded-tl-none"
                      )}>
                        {msg.content}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-4">
                <Card className="border-2 border-primary/10 shadow-sm">
                  <CardContent className="p-3">
                    <Textarea 
                      placeholder="Type your reply here..." 
                      className="min-h-[100px] border-0 focus-visible:ring-0 resize-none"
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                    />
                    <div className="flex items-center justify-between mt-2 pt-2 border-t">
                      <div className="flex gap-1">
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                      <Button size="sm" className="gap-2" onClick={handleSendReply}>
                        <Send className="h-4 w-4" />
                        Send Reply
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-semibold">Customer Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${selectedTicket.customer.name}`} />
                    <AvatarFallback>{selectedTicket.customer.name[0]}</AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="font-medium">{selectedTicket.customer.name}</div>
                    <div className="text-xs text-muted-foreground">{selectedTicket.customer.email}</div>
                  </div>
                </div>
                <Separator />
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground flex items-center gap-2"><Mail className="h-3 w-3" /> Email</span>
                    <span className="font-medium truncate ml-2">{selectedTicket.customer.email}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground flex items-center gap-2"><UserCircle className="h-3 w-3" /> Customer ID</span>
                    <span className="font-medium">CUST-8821</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground flex items-center gap-2"><Calendar className="h-3 w-3" /> Joined</span>
                    <span className="font-medium">Jan 2023</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-semibold">Ticket Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Assigned To</label>
                    <Select defaultValue={selectedTicket.assignedTo?.name || "unassigned"}>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select assignee" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="unassigned">Unassigned</SelectItem>
                        <SelectItem value="Jordan Smith">Jordan Smith</SelectItem>
                        <SelectItem value="Emma Wilson">Emma Wilson</SelectItem>
                        <SelectItem value="Leo Garcia">Leo Garcia</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Priority</label>
                    <Select defaultValue={selectedTicket.priority}>
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Low">Low</SelectItem>
                        <SelectItem value="Medium">Medium</SelectItem>
                        <SelectItem value="High">High</SelectItem>
                        <SelectItem value="Urgent">Urgent</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Status</label>
                    <Select defaultValue={selectedTicket.status}>
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Open">Open</SelectItem>
                        <SelectItem value="In Progress">In Progress</SelectItem>
                        <SelectItem value="Resolved">Resolved</SelectItem>
                        <SelectItem value="Closed">Closed</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <Separator />

                <div className="space-y-2">
                  <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Tags</label>
                  <div className="flex flex-wrap gap-1">
                    <Badge variant="secondary" className="text-[10px]">#v2.4</Badge>
                    <Badge variant="secondary" className="text-[10px]">#api</Badge>
                    <Badge variant="secondary" className="text-[10px]">#high-priority</Badge>
                    <Button variant="outline" size="icon" className="h-5 w-5 rounded-full">
                      <Plus className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="flex min-h-screen bg-muted/30 dark:bg-background">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex w-64 flex-col border-r bg-background">
        <SidebarContent />
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header */}
        <header className="h-16 border-b bg-background flex items-center justify-between px-4 md:px-8 shrink-0">
          <div className="flex items-center gap-4 flex-1">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="p-0 w-64">
                <div className="flex flex-col h-full">
                  <SidebarContent />
                </div>
              </SheetContent>
            </Sheet>
            <div className="relative w-full max-w-md hidden sm:block">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input 
                type="search" 
                placeholder="Search tickets, customers, IDs..." 
                className="pl-9 bg-muted/50 border-none focus-visible:ring-1"
              />
            </div>
          </div>
          <div className="flex items-center gap-2 md:gap-4">
            <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2">
                  <Plus className="h-4 w-4" />
                  <span className="hidden sm:inline">New Ticket</span>
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[525px]">
                <form onSubmit={handleCreateTicket}>
                  <DialogHeader>
                    <DialogTitle>Create Support Ticket</DialogTitle>
                    <DialogDescription>
                      Fill in the details below to open a new support request.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="grid gap-2">
                      <label htmlFor="subject" className="text-sm font-medium">Subject</label>
                      <Input id="subject" placeholder="Brief summary of the issue" required />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="grid gap-2">
                        <label className="text-sm font-medium">Category</label>
                        <Select defaultValue="General">
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Technical">Technical</SelectItem>
                            <SelectItem value="Billing">Billing</SelectItem>
                            <SelectItem value="General">General</SelectItem>
                            <SelectItem value="Feature Request">Feature Request</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="grid gap-2">
                        <label className="text-sm font-medium">Priority</label>
                        <Select defaultValue="Medium">
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Low">Low</SelectItem>
                            <SelectItem value="Medium">Medium</SelectItem>
                            <SelectItem value="High">High</SelectItem>
                            <SelectItem value="Urgent">Urgent</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="grid gap-2">
                      <label htmlFor="email" className="text-sm font-medium">Customer Email</label>
                      <Input id="email" type="email" placeholder="customer@example.com" required />
                    </div>
                    <div className="grid gap-2">
                      <label htmlFor="desc" className="text-sm font-medium">Description</label>
                      <Textarea id="desc" placeholder="Describe the issue in detail..." className="min-h-[100px]" required />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button type="button" variant="outline" onClick={() => setIsCreateModalOpen(false)}>Cancel</Button>
                    <Button type="submit">Create Ticket</Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </header>

        {/* View Content */}
        <ScrollArea className="flex-1">
          <div className="p-4 md:p-8 max-w-7xl mx-auto w-full">
            {selectedTicketId ? renderTicketDetail() : (
              <>
                <div className="mb-8">
                  <h1 className="text-3xl font-bold tracking-tight mb-1 capitalize">
                    {view === "dashboard" ? "Support Dashboard" : view.replace("-", " ")}
                  </h1>
                  <p className="text-muted-foreground">
                    {view === "dashboard" 
                      ? "Welcome back, Jordan. Here's what's happening today." 
                      : `Manage and track ${view.replace("-", " ")} for your organization.`}
                  </p>
                </div>
                {renderDashboard()}
              </>
            )}
          </div>
        </ScrollArea>
      </main>
    </div>
  );
}
