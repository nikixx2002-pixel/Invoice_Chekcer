import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { ArrowLeft, FileText, AlertTriangle, CheckCircle, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import Header from "@/components/Header";
 
interface ProcessedFile {
  filename: string;
  file_type: string;
  file_size: number;
  processing_timestamp: string;
  extraction_successful: boolean;
  invoice_data: Record<string, any>;
  rendered_table?: string;
  validation_result?: any;
  confidence_score?: number;
}
 
interface Discrepancy {
  field: string;
  issue: string;
  invoice_value: any;
  expected_value: any;
  severity: "high" | "medium" | "low";
  difference?: number;
}
 
interface ValidationResult {
  validation_status: "approved" | "pending" | "rejected";
  discrepancies: Discrepancy[];
  total_discrepancies: number;
  validation_timestamp: string;
}
 
const InvoiceSummary = () => {
  const { invoiceId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
 
  const [invoiceData, setInvoiceData] = useState<ProcessedFile | null>(null);
  const [validationResult, setValidationResult] = useState<ValidationResult | null>(null);
  const [isValidating, setIsValidating] = useState(false);
  const [confidenceScore, setConfidenceScore] = useState(0);
 
  useEffect(() => {
    const storedData = sessionStorage.getItem(`invoice_${invoiceId}`);
    if (storedData) {
      const data = JSON.parse(storedData);
      setInvoiceData(data);
      if (data.validation_result) setValidationResult(data.validation_result);
      if (data.confidence_score) setConfidenceScore(data.confidence_score);
    } else {
      toast({
        title: "Invoice not found",
        description: "The requested invoice could not be loaded.",
        variant: "destructive",
      });
      navigate("/");
    }
  }, [invoiceId, navigate, toast]);
 
  const calculateConfidenceScore = (data: ProcessedFile) => {
    let score = 0;
    const invoice = data.invoice_data;
    if (invoice.invoice_number) score += 15;
    if (invoice.vendor_name) score += 15;
    if (invoice.total_amount > 0) score += 20;
    if (invoice.invoice_date) score += 10;
    if (invoice.work_order) score += 15;
    if (invoice.line_items?.length > 0) score += 10;
    if (invoice.vendor_address) score += 10;
    if (invoice.payment_terms) score += 5;
    setConfidenceScore(score);
  };
 
  const validateInvoice = async () => {
  if (!invoiceData) return;
  setIsValidating(true);
 
  try {
    const mockWorkOrder = {
      work_order_number: invoiceData.invoice_data.work_order,
      vendor_name: invoiceData.invoice_data.vendor_name,
      approved_amount: invoiceData.invoice_data.total_amount * 0.95,
    };
 
    const response = await fetch("http://localhost:8000/validate-invoice/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        invoice_data: invoiceData.invoice_data,
        work_order_data: mockWorkOrder,
      }),
    });
 
    if (!response.ok) throw new Error("Validation failed");
 
    const apiResult = await response.json(); // Only call once
    setValidationResult(apiResult.validation); // Only the validation object
    setConfidenceScore(apiResult.validation?.confidence_score ?? 0);
 
    toast({
      title: "Validation complete",
      description: `Status: ${apiResult.validation?.validation_status ?? "Unknown"}`,
    });
 
  } catch (error) {
    toast({
      title: "Validation error",
      description: "Failed to validate invoice. Please try again.",
      variant: "destructive",
    });
  } finally {
    setIsValidating(false);
  }
};
 
  const getStatusColor = (status: string) => {
    switch (status) {
      case "approved": return "text-green-600";
      case "rejected": return "text-red-600";
      case "pending": return "text-yellow-600";
      default: return "text-gray-600";
    }
  };
 
  const getStatusIcon = (status: string) => {
    switch (status) {
      case "approved": return <CheckCircle className="w-5 h-5 text-green-600" />;
      case "rejected": return <XCircle className="w-5 h-5 text-red-600" />;
      case "pending": return <AlertTriangle className="w-5 h-5 text-yellow-600" />;
      default: return null;
    }
  };
 
  if (!invoiceData) return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="flex items-center justify-center h-[calc(100vh-80px)]">
        <div className="text-center">
          <p className="text-muted-foreground">Loading invoice data...</p>
        </div>
      </div>
    </div>
  );
 
  const invoice = invoiceData.invoice_data;
 
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="container mx-auto p-6">
        <div className="flex items-center gap-4 mb-6">
          <Button variant="ghost" onClick={() => navigate("/")} className="flex items-center gap-2">
            <ArrowLeft className="w-4 h-4" /> Back to Upload
          </Button>
          <div className="flex items-center gap-2">
            <FileText className="w-6 h-6 text-primary" />
            <h1 className="text-2xl font-bold">Invoice Summary</h1>
          </div>
        </div>
 
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Invoice Details */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader><CardTitle>Invoice Information</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                {/* Render all fields dynamically except line_items */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {Object.entries(invoice).map(([key, value]) => {
                    if (key === "line_items") return null;
                    return (
                      <div key={key}>
                        <label className="text-sm font-medium text-muted-foreground">{key.replace(/_/g, " ")}</label>
                        <p className="font-semibold">{value ?? "-"}</p>
                      </div>
                    );
                  })}
                </div>
 
                {/* Line Items Table */}
                {/* Line Items Table */}
                {invoice.line_items && invoice.line_items.length > 0 && (
                  <div className="mt-4 overflow-x-auto">
                    <label className="text-sm font-medium text-muted-foreground mb-2 block">Line Items</label>
                    <table className="min-w-full border border-gray-200 rounded-md shadow-sm">
                      <thead className="bg-gray-100">
                        <tr>
                          <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">Description</th>
                          <th className="px-4 py-2 text-right text-sm font-semibold text-gray-700">Quantity</th>
                          <th className="px-4 py-2 text-right text-sm font-semibold text-gray-700">Unit Price</th>
                          <th className="px-4 py-2 text-right text-sm font-semibold text-gray-700">Amount</th>
                        </tr>
                      </thead>
                      <tbody>
                        {invoice.line_items.map((item, idx) => (
                          <tr key={idx} className={idx % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                            <td className="px-4 py-2 text-left">{item.description ?? "-"}</td>
                            <td className="px-4 py-2 text-right">{item.quantity ?? "-"}</td>
                            <td className="px-4 py-2 text-right">
                              {item.unit_price != null ? `${invoice.currency ?? ""} ${item.unit_price.toFixed(2)}` : "-"}
                            </td>
                            <td className="px-4 py-2 text-right">
                              {item.amount != null ? `${invoice.currency ?? ""} ${item.amount.toFixed(2)}` : "-"}
                            </td>
                          </tr>
                        ))}
                        {/* Optional Total Row */}
                        <tr className="bg-gray-200 font-semibold">
                          <td className="px-4 py-2 text-left">Total</td>
                          <td className="px-4 py-2 text-right"></td>
                          <td className="px-4 py-2 text-right"></td>
                          <td className="px-4 py-2 text-right">
                            {invoice.total_amount != null ? `${invoice.currency ?? ""} ${invoice.total_amount.toFixed(2)}` : "-"}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                )}
 
 
              </CardContent>
            </Card>
 
            {/* Validation Results */}
          {/* Validation Results */}
          {validationResult && (
            <Card className="rounded-2xl shadow-lg border border-gray-200">
              <CardHeader className="bg-gray-100 rounded-t-2xl">
                <CardTitle className="flex items-center gap-2 text-xl font-semibold text-gray-800">
                  {getStatusIcon(validationResult.validation_status)}
                  Validation Insights
                </CardTitle>
              </CardHeader>
 
              <CardContent className="p-6 space-y-6">
                {/* Status */}
                <div className="flex items-center gap-3">
                  <span className="font-semibold text-gray-700">Status:</span>
                  <Badge
                    className={
                      validationResult.validation_status === "approved"
                        ? "bg-green-600 text-white px-3 py-1 font-bold"
                        : validationResult.validation_status === "rejected"
                        ? "bg-red-600 text-white px-3 py-1 font-bold"
                        : "bg-yellow-500 text-white px-3 py-1 font-bold"
                    }
                  >
                    {(validationResult.validation_status ?? "pending").toUpperCase()}
                  </Badge>
                </div>
 
                {/* Discrepancy Section */}
                {validationResult?.discrepancies?.length > 0 && (
                  <div>
                    <h4 className="font-semibold text-lg mb-4 text-gray-800 border-b pb-2">
                      Discrepancy Insights
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {validationResult.discrepancies.map((d, idx) => (
                        <div
                          key={idx}
                          className="p-5 rounded-xl border border-gray-200 bg-white shadow-sm hover:shadow-md transition-all duration-200"
                        >
                          <div className="flex items-center justify-between mb-3">
                            <Badge
                              className={
                                d.severity === "high"
                                  ? "bg-red-600 text-white px-2 py-1 text-xs"
                                  : d.severity === "medium"
                                  ? "bg-yellow-500 text-white px-2 py-1 text-xs"
                                  : "bg-gray-400 text-white px-2 py-1 text-xs"
                              }
                            >
                              {d.severity.toUpperCase()}
                            </Badge>
                            <span className="font-semibold text-gray-800 capitalize">
                              {d.field.replace(/_/g, " ")}
                            </span>
                          </div>
 
                          <p className="text-sm text-gray-600 mb-2">{d.issue}</p>
 
                          <div className="text-sm space-y-1">
                          <p>
                            <span className="font-medium text-gray-700">Invoice: </span>
                            {typeof d.invoice_value === "object" ? (
                              <ul className="list-disc list-inside text-gray-800">
                                {Object.entries(d.invoice_value).map(([k, v]) => (
                                  <li key={k}>
                                  <span className="capitalize">{k}</span>: {String(v ?? "-")}
                                </li>
 
                                ))}
                              </ul>
                            ) : (
                              <span className="text-gray-800">{d.invoice_value ?? "-"}</span>
                            )}
                          </p>
                            <p>
                              <span className="font-medium text-gray-700">Expected: </span>
                              <span className="text-gray-800">{d.expected_value ?? "-"}</span>
                            </p>
                            {d.difference && (
                              <p className="text-red-600 font-semibold">
                                Difference: {d.difference.toFixed(2)}
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
 
 
          </div>
         
          {/* Sidebar */}
          <div className="space-y-6">
            {/* AI Confidence Score */}
            <Card>
              <CardHeader><CardTitle>AI Confidence Score</CardTitle></CardHeader>
              <CardContent>
                <div className="text-center">
                  <div className="text-3xl font-bold mb-2">{confidenceScore}%</div>
                  <Progress value={confidenceScore} className="mb-2" />
                  <p className="text-sm text-muted-foreground">
                    {confidenceScore >= 80 ? "High confidence" :
                     confidenceScore >= 60 ? "Medium confidence" : "Low confidence"}
                  </p>
                </div>
              </CardContent>
            </Card>
 
            {/* Processing Info */}
            <Card>
              <CardHeader><CardTitle>Processing Info</CardTitle></CardHeader>
              <CardContent className="space-y-2">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Filename</label>
                  <p className="text-sm">{invoiceData.filename}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">File Type</label>
                  <p className="text-sm">{invoiceData.file_type}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Size</label>
                  <p className="text-sm">{(invoiceData.file_size / 1024 / 1024).toFixed(2)} MB</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Processed</label>
                  <p className="text-sm">{new Date(invoiceData.processing_timestamp).toLocaleString()}</p>
                </div>
              </CardContent>
            </Card>
 
            {/* Actions */}
            <Card>
              <CardHeader><CardTitle>Actions</CardTitle></CardHeader>
              <CardContent className="space-y-2">
                <Button onClick={validateInvoice} disabled={isValidating} className="w-full">
                  {isValidating ? "Validating..." : "Validate with Work Order"}
                </Button>
                <Button variant="outline" className="w-full">Download Summary</Button>
                <Button variant="outline" className="w-full">Flag for Review</Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};
 
export default InvoiceSummary;