'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Download, Loader2 } from 'lucide-react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

interface PrintCommandsButtonProps {
  crlCommands: string;
  userExplanation: string;
}

export function PrintCommandsButton({ crlCommands, userExplanation }: PrintCommandsButtonProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const generatePdf = async () => {
    setLoading(true);
    const printElement = document.getElementById('print-area');

    if (!printElement) {
        toast({
            variant: 'destructive',
            title: 'Error',
            description: 'Could not find printable content.',
        });
        setLoading(false);
        return;
    }

    try {
      const canvas = await html2canvas(printElement, {
        scale: 3, // for 300 DPI
        backgroundColor: null, // Transparent background
      });
      
      const imgData = canvas.toDataURL('image/png');
      
      // 8.5 x 11 inches, in points (72 points per inch)
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'in',
        format: 'letter'
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const canvasWidth = canvas.width;
      const canvasHeight = canvas.height;
      const canvasAspectRatio = canvasWidth / canvasHeight;
      
      // Center the image on the page, with some margin
      const margin = 0.75; // 0.75 inch
      const contentWidth = pdfWidth - (margin * 2);
      const imgHeight = contentWidth / canvasAspectRatio;
      
      const yPos = (pdfHeight - imgHeight) / 2;

      pdf.addImage(imgData, 'PNG', margin, yPos, contentWidth, imgHeight);
      pdf.save('crl-commands.pdf');

    } catch (error) {
      console.error('Failed to generate PDF:', error);
      toast({
        variant: 'destructive',
        title: 'Failed to generate PDF',
        description: 'An unexpected error occurred while creating the PDF.',
      });
    } finally {
        setLoading(false);
    }
  };

  // This hidden element is used for rendering the PDF content
  const PrintableView = () => (
    <div id="print-area" style={{ 
        position: 'absolute', 
        left: '-9999px', 
        top: 'auto',
        width: '7in', // Approx width on an 8.5in page with margins
        padding: '1in',
        fontFamily: 'Inter, sans-serif',
        color: 'black',
        background: 'white'
    }}>
        <h1 style={{ fontSize: '24pt', fontWeight: 'bold', marginBottom: '30px', textAlign: 'center' }}>
            Generated CRL Commands
        </h1>
        <pre style={{ 
            fontSize: '12pt', 
            whiteSpace: 'pre-wrap', 
            wordWrap: 'break-word',
            fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
            backgroundColor: '#f1f5f9',
            padding: '20px',
            borderRadius: '8px'
        }}>
            {crlCommands}
        </pre>
        <div style={{ marginTop: '25px'}}>
            <h2 style={{ fontSize: '14pt', fontWeight: '600', marginBottom: '10px' }}>
                Why these commands help
            </h2>
            <p style={{ fontSize: '12pt' }}>
                {userExplanation}
            </p>
        </div>
    </div>
  );

  return (
    <>
      <PrintableView />
      <Button
        onClick={generatePdf}
        variant="outline"
        disabled={loading}
      >
        {loading ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <Download className="mr-2 h-4 w-4" />
        )}
        Download PDF
      </Button>
    </>
  );
}
