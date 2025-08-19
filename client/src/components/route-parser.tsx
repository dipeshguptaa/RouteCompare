import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { RouteAnalysis } from "@shared/schema";

interface RouteParserProps {
  onParsed: (routes: RouteAnalysis[]) => void;
  platform: 'desidime' | 'pepper';
}

export default function RouteParser({ onParsed, platform }: RouteParserProps) {
  const [content, setContent] = useState("");
  const [isParsing, setIsParsing] = useState(false);

  const parseRoutes = async () => {
    if (!content.trim()) return;

    setIsParsing(true);
    try {
      // Simulate parsing delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock parsed routes based on platform
      const mockRoutes: RouteAnalysis[] = platform === 'desidime' 
        ? [
            {
              method: 'GET',
              path: '/indian-deals',
              controller: 'deals#indian_deals',
              action: 'indian_deals',
              helper: 'indian_deals_path',
              type: 'collection',
            },
            {
              method: 'POST',
              path: '/paytm-integration',
              controller: 'payments#paytm_callback',
              action: 'paytm_callback',
              helper: 'paytm_integration_path',
              type: 'custom',
            },
          ]
        : [
            {
              method: 'GET',
              path: '/hot-deals',
              controller: 'deals#hot_deals',
              action: 'hot_deals',
              helper: 'hot_deals_path',
              type: 'collection',
            },
            {
              method: 'POST',
              path: '/paypal-integration',
              controller: 'payments#paypal_callback',
              action: 'paypal_callback',
              helper: 'paypal_integration_path',
              type: 'custom',
            },
          ];

      onParsed(mockRoutes);
    } finally {
      setIsParsing(false);
    }
  };

  return (
    <Card data-testid={`card-parser-${platform}`}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Badge variant={platform === 'desidime' ? 'default' : 'secondary'}>
            {platform}
          </Badge>
          Routes Parser
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Textarea
          placeholder={`Paste your ${platform} routes.rb content here...`}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="min-h-32 font-mono text-sm"
          data-testid={`textarea-${platform}`}
        />
        <Button
          onClick={parseRoutes}
          disabled={!content.trim() || isParsing}
          className="w-full"
          data-testid={`button-parse-${platform}`}
        >
          {isParsing ? "Parsing..." : "Parse Routes"}
        </Button>
      </CardContent>
    </Card>
  );
}
