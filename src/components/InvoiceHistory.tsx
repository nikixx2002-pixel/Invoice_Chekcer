import { useState } from "react";
import { Clock, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

interface Invoice {
  id: string;
  company: string;
  amount: number;
  workOrder: string;
  date: string;
  status: 'approved' | 'pending' | 'rejected' | 'escalated';
}

const mockInvoices: Invoice[] = [
  {
    id: "INV-2025-001",
    company: "ABC Construction",
    amount: 5420.5,
    workOrder: "WO-2025-105",
    date: "20/01/2025",
    status: "approved"
  },
  {
    id: "INV-2025-002", 
    company: "XYZ Materials",
    amount: 2890.75,
    workOrder: "WO-2025-106",
    date: "19/01/2025",
    status: "pending"
  },
  {
    id: "INV-2025-003",
    company: "DEF Services", 
    amount: 1250,
    workOrder: "WO-2025-107",
    date: "18/01/2025",
    status: "rejected"
  },
  {
    id: "INV-2025-004",
    company: "GHI Contractors",
    amount: 8750.25,
    workOrder: "WO-2025-108", 
    date: "17/01/2025",
    status: "escalated"
  }
];

const InvoiceHistory = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");

  const filters = ["All", "Approved", "Pending", "Rejected", "Escalated"];

  const filteredInvoices = mockInvoices.filter(invoice => {
    const matchesSearch = invoice.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         invoice.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = activeFilter === "All" || 
                         invoice.status.toLowerCase() === activeFilter.toLowerCase();
    return matchesSearch && matchesFilter;
  });

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'approved': return 'approved';
      case 'pending': return 'pending'; 
      case 'rejected': return 'rejected';
      case 'escalated': return 'escalated';
      default: return 'secondary';
    }
  };

  return (
    <div className="w-96 bg-card border-r border-border h-full flex flex-col">
      <div className="p-6 border-b border-border">
        <div className="flex items-center gap-2 mb-4">
          <Clock className="h-5 w-5 text-muted-foreground" />
          <h2 className="text-lg font-semibold">Invoice History</h2>
        </div>
        
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search invoices..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        
        <div className="flex flex-wrap gap-2">
          {filters.map((filter) => (
            <Button
              key={filter}
              variant={activeFilter === filter ? "default" : "outline"}
              size="sm"
              onClick={() => setActiveFilter(filter)}
              className="text-xs"
            >
              {filter}
            </Button>
          ))}
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto">
        <div className="p-4 space-y-3">
          {filteredInvoices.map((invoice) => (
            <div key={invoice.id} className="bg-background p-4 rounded-lg border border-border hover:shadow-sm transition-shadow cursor-pointer">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h3 className="font-medium text-sm">{invoice.id}</h3>
                  <Badge 
                    variant="secondary" 
                    className={`mt-1 text-xs bg-${getStatusVariant(invoice.status)} text-${getStatusVariant(invoice.status)}-foreground`}
                  >
                    {invoice.status}
                  </Badge>
                </div>
              </div>
              
              <p className="text-sm text-foreground font-medium mb-1">{invoice.company}</p>
              <p className="text-lg font-semibold text-foreground mb-2">
                ${invoice.amount.toLocaleString()}
              </p>
              <div className="text-xs text-muted-foreground space-y-1">
                <p>WO: {invoice.workOrder}</p>
                <p>{invoice.date}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default InvoiceHistory;