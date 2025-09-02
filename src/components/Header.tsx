import { FileText, User } from "lucide-react";
import { Button } from "@/components/ui/button";

const Header = () => {
  return (
    <header className="bg-primary text-primary-foreground px-6 py-4 flex items-center justify-between">
      <div className="flex items-center gap-8">
        <div className="flex items-center gap-2">
          <FileText className="h-6 w-6" />
          <h1 className="text-xl font-semibold">Invoice Validation Tool</h1>
        </div>
        
        <nav className="flex items-center gap-6">
          <Button variant="ghost" className="text-primary-foreground hover:bg-primary-foreground/10">
            Dashboard
          </Button>
          <Button variant="ghost" className="text-primary-foreground hover:bg-primary-foreground/10">
            Invoices
          </Button>
          <Button variant="ghost" className="text-primary-foreground hover:bg-primary-foreground/10">
            Approvals
          </Button>
        </nav>
      </div>
      
      <Button variant="ghost" size="icon" className="text-primary-foreground hover:bg-primary-foreground/10">
        <User className="h-5 w-5" />
      </Button>
    </header>
  );
};

export default Header;