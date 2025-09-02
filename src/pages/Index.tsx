import Header from "@/components/Header";
import InvoiceHistory from "@/components/InvoiceHistory";
import UploadZone from "@/components/UploadZone";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="flex h-[calc(100vh-80px)]">
        <InvoiceHistory />
        <UploadZone />
      </div>
    </div>
  );
};

export default Index;
