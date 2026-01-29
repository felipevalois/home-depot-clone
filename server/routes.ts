import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import type { KevelResponse, KevelProductAd } from "@shared/schema";

const KEVEL_API_URL = "https://e-11853.adzerk.net/api/v2";
const KEVEL_USERDB_URL = "https://e-11853.adzerk.net/udb/11853";
const KEVEL_API_KEY = "CE4C7E77aFB65a4E5Da892CaFE72298BCA8D";

// Helper to create headers with API key
const kevelHeaders = {
  "Content-Type": "application/json",
  "X-Adzerk-ApiKey": KEVEL_API_KEY
};

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // Kevel Sponsored Video API proxy endpoint
  app.post("/api/ads/sponsored-video", async (req, res) => {
    try {
      const { customRequest, returnRaw } = req.body;
      
      const kevelBody = customRequest || {
        user: {
          key: "felipevalois"
        },
        placements: [
          {
            divName: "sponsored-video",
            networkId: "11853",
            siteId: "1315126",
            adTypes: [163],
            eventIds: [1, 2, 4, 70, 71, 72, 73, 74, 75, 76, 77, 79]
          }
        ]
      };

      const response = await fetch(KEVEL_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(kevelBody)
      });

      if (!response.ok) {
        throw new Error(`Kevel API error: ${response.status}`);
      }

      const rawResponse = await response.json();
      
      // Always return raw response for sponsored video (it needs all the data for VAST building)
      return res.json(rawResponse);
    } catch (error) {
      console.error("Kevel Sponsored Video API error:", error);
      res.status(500).json({ error: "Failed to fetch sponsored video ad" });
    }
  });

  // Kevel Ad API proxy endpoint
  app.post("/api/ads/products", async (req, res) => {
    try {
      // Allow full custom request body override, or use defaults
      const { customRequest, userKey, returnRaw, explain } = req.body;
      
      const kevelBody = customRequest || {
        placements: [
          {
            divName: "products",
            networkId: 11853,
            siteId: 1307101,
            adTypes: [18],
            count: 5
          }
        ],
        user: {
          key: userKey || "abc123"
        },
        enableBotFiltering: true,
        consent: {
          gdpr: true
        }
      };

      // Build headers - add X-Adzerk-Explain if requested
      const headers: Record<string, string> = {
        "Content-Type": "application/json"
      };
      
      if (explain) {
        headers["X-Adzerk-Explain"] = KEVEL_API_KEY;
      }

      const response = await fetch(KEVEL_API_URL, {
        method: "POST",
        headers,
        body: JSON.stringify(kevelBody)
      });

      if (!response.ok) {
        throw new Error(`Kevel API error: ${response.status}`);
      }

      // Get raw JSON response
      const rawResponse = await response.json();
      
      // Log explain response for debugging
      if (explain) {
        console.log('Explain response from Kevel:', JSON.stringify(rawResponse, null, 2));
      }
      
      // Return full raw response if requested (for debugging)
      if (returnRaw) {
        return res.json(rawResponse);
      }
      
      // Type cast for our internal use
      const kevelResponse: KevelResponse = rawResponse;
      
      // Transform Kevel response to our product format
      const products: KevelProductAd[] = (kevelResponse.decisions?.products || []).map((ad) => {
        const data = ad.contents[0]?.data;
        return {
          id: data?.ctproduct_id || String(ad.adId),
          name: data?.ctproduct_name || "Product",
          price: (data?.ctretail_price || 0) / 100, // Convert cents to reais
          cashPrice: (data?.ctcash_price || 0) / 100,
          installmentPrice: (data?.ctinstallment_price || 0) / 100,
          installmentTerm: data?.ctinstallment_term || 12,
          image: data?.ctproduct_image_url || "",
          brandName: data?.ctbrand_name || "",
          badgeText: data?.ctbadge_text,
          clickUrl: ad.clickUrl,
          impressionUrl: ad.impressionUrl,
          advertiserId: ad.advertiserId || 0
        };
      });

      res.json(products);
    } catch (error) {
      console.error("Kevel API error:", error);
      res.status(500).json({ error: "Failed to fetch ads" });
    }
  });

  // ============================================
  // Purchase Attribution API
  // Based on https://dev.kevel.com/reference/purchase
  // ============================================

  // Send purchase event for attribution
  app.post("/api/purchase", async (req, res) => {
    try {
      const { userKey, productId, quantity, price, transactionId } = req.body;
      
      if (!userKey || !productId || !quantity || !price) {
        return res.status(400).json({ 
          error: "Required parameters: userKey, productId, quantity, price" 
        });
      }

      const timestamp = new Date().toISOString();
      const txnId = transactionId || `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      // Build the purchase URL with query params
      const purchaseUrl = new URL(`https://e-11853.adzerk.net/c/11853/purchase`);
      purchaseUrl.searchParams.set('userKey', userKey);
      purchaseUrl.searchParams.set('productId', productId);
      purchaseUrl.searchParams.set('timestamp', timestamp);
      purchaseUrl.searchParams.set('quantity', String(quantity));
      purchaseUrl.searchParams.set('price', String(price));
      purchaseUrl.searchParams.set('transactionId', txnId);

      console.log('[Purchase Attribution]', purchaseUrl.toString());

      const response = await fetch(purchaseUrl.toString(), {
        method: "GET",
        headers: {
          "X-Adzerk-ApiKey": KEVEL_API_KEY
        }
      });

      const debugHeader = response.headers.get('kevel-debug');
      console.log('[Purchase Response]', response.status, debugHeader);

      if (response.status === 200) {
        // Purchase was attributed to an ad
        res.json({ 
          success: true, 
          attributed: true, 
          transactionId: txnId,
          message: "Purchase attributed to ad campaign"
        });
      } else if (response.status === 204) {
        // Purchase not attributable
        res.json({ 
          success: true, 
          attributed: false, 
          transactionId: txnId,
          message: debugHeader || "Purchase not attributable to any ad"
        });
      } else {
        const errorText = await response.text();
        throw new Error(`Purchase error: ${response.status} - ${errorText}`);
      }
    } catch (error) {
      console.error("Purchase attribution error:", error);
      res.status(500).json({ error: "Failed to process purchase" });
    }
  });

  // ============================================
  // UserDB API Endpoints
  // Based on https://dev.kevel.com/reference/read-a-users-record
  // ============================================

  // Read user record from Kevel UserDB
  app.get("/api/userdb/read", async (req, res) => {
    try {
      const userKey = req.query.userKey as string;
      if (!userKey) {
        return res.status(400).json({ error: "userKey is required" });
      }

      const response = await fetch(
        `${KEVEL_USERDB_URL}/read?userKey=${encodeURIComponent(userKey)}`,
        { headers: kevelHeaders }
      );
      
      if (!response.ok) {
        if (response.status === 404) {
          return res.json({ isNew: true, key: userKey, interests: [], custom: {}, retargetingSegments: {} });
        }
        throw new Error(`UserDB read error: ${response.status}`);
      }

      const userData = await response.json();
      res.json(userData);
    } catch (error) {
      console.error("UserDB read error:", error);
      res.status(500).json({ error: "Failed to read user data" });
    }
  });

  // Set custom properties for user
  // POST https://e-{networkId}.adzerk.net/udb/{networkId}/customProperties?userKey={userKey}
  app.post("/api/userdb/custom", async (req, res) => {
    try {
      const { userKey, properties } = req.body;
      if (!userKey) {
        return res.status(400).json({ error: "userKey is required" });
      }

      const response = await fetch(
        `${KEVEL_USERDB_URL}/customProperties?userKey=${encodeURIComponent(userKey)}`,
        {
          method: "POST",
          headers: kevelHeaders,
          body: JSON.stringify(properties || {})
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`UserDB custom error: ${response.status} - ${errorText}`);
      }

      res.json({ success: true, message: "Custom properties updated" });
    } catch (error) {
      console.error("UserDB custom error:", error);
      res.status(500).json({ error: "Failed to set custom properties" });
    }
  });

  // Add interest for user
  // GET https://e-{networkId}.adzerk.net/udb/{networkId}/interest/i.gif?userKey={UserKey}&interest={interest}
  app.post("/api/userdb/interest", async (req, res) => {
    try {
      const { userKey, interest } = req.body;
      if (!userKey || !interest) {
        return res.status(400).json({ error: "userKey and interest are required" });
      }

      const response = await fetch(
        `${KEVEL_USERDB_URL}/interest/i.gif?userKey=${encodeURIComponent(userKey)}&interest=${encodeURIComponent(interest)}`,
        { headers: kevelHeaders }
      );

      if (!response.ok) {
        throw new Error(`UserDB interest error: ${response.status}`);
      }

      res.json({ success: true, message: "Interest added" });
    } catch (error) {
      console.error("UserDB interest error:", error);
      res.status(500).json({ error: "Failed to add interest" });
    }
  });

  // Remove interests from user
  // DELETE https://e-{networkId}.adzerk.net/udb/{networkId}/interests?userKey={userKey}
  app.delete("/api/userdb/interests", async (req, res) => {
    try {
      const { userKey, interests } = req.body;
      if (!userKey || !interests) {
        return res.status(400).json({ error: "userKey and interests array are required" });
      }

      const response = await fetch(
        `${KEVEL_USERDB_URL}/interests?userKey=${encodeURIComponent(userKey)}`,
        {
          method: "DELETE",
          headers: kevelHeaders,
          body: JSON.stringify(interests)
        }
      );

      if (!response.ok) {
        throw new Error(`UserDB remove interests error: ${response.status}`);
      }

      res.json({ success: true, message: "Interests removed" });
    } catch (error) {
      console.error("UserDB remove interests error:", error);
      res.status(500).json({ error: "Failed to remove interests" });
    }
  });

  // Add user to segments (Audience segments)
  // POST /udb/{networkId}/segments?userKey={userKey}
  // Body: { "segments": [int32, ...] }
  app.post("/api/userdb/segments", async (req, res) => {
    try {
      const { userKey, segmentIds } = req.body;
      if (!userKey || !segmentIds || !Array.isArray(segmentIds)) {
        return res.status(400).json({ error: "userKey and segmentIds array are required" });
      }

      const response = await fetch(
        `${KEVEL_USERDB_URL}/segments?userKey=${encodeURIComponent(userKey)}`,
        {
          method: "POST",
          headers: kevelHeaders,
          body: JSON.stringify({ segments: segmentIds })
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`UserDB segments error: ${response.status} - ${errorText}`);
      }

      res.json({ success: true, message: `Added to ${segmentIds.length} segment(s)` });
    } catch (error) {
      console.error("UserDB segments error:", error);
      res.status(500).json({ error: "Failed to add to segments" });
    }
  });

  // Remove user segments (Audience segments)
  // DELETE /udb/{networkId}/segments?userKey={userKey}
  // Body: { "segments": [int32, ...] } or empty to remove all
  app.delete("/api/userdb/segments", async (req, res) => {
    try {
      const { userKey, segmentIds } = req.body;
      if (!userKey) {
        return res.status(400).json({ error: "userKey is required" });
      }

      const deleteBody = segmentIds && segmentIds.length > 0 
        ? JSON.stringify({ segments: segmentIds })
        : undefined;

      const response = await fetch(
        `${KEVEL_USERDB_URL}/segments?userKey=${encodeURIComponent(userKey)}`,
        {
          method: "DELETE",
          headers: {
            "X-Adzerk-ApiKey": KEVEL_API_KEY,
            "Content-Type": "application/json"
          },
          body: deleteBody,
          // @ts-ignore - duplex is needed for Node.js fetch with body
          duplex: deleteBody ? 'half' : undefined
        } as RequestInit
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`UserDB segments delete error: ${response.status} - ${errorText}`);
      }

      res.json({ success: true, message: segmentIds?.length ? `Removed ${segmentIds.length} segment(s)` : "Removed all segments" });
    } catch (error) {
      console.error("UserDB segments delete error:", error);
      res.status(500).json({ error: "Failed to remove segments" });
    }
  });

  // Set opt-out for user
  // GET https://e-{networkId}.adzerk.net/udb/{networkId}/optout/i.gif?userKey={userKey}
  app.post("/api/userdb/optout", async (req, res) => {
    try {
      const { userKey } = req.body;
      if (!userKey) {
        return res.status(400).json({ error: "userKey is required" });
      }

      const response = await fetch(
        `${KEVEL_USERDB_URL}/optout/i.gif?userKey=${encodeURIComponent(userKey)}`,
        { headers: kevelHeaders }
      );

      if (!response.ok) {
        throw new Error(`UserDB optout error: ${response.status}`);
      }

      res.json({ success: true, message: "User opted out" });
    } catch (error) {
      console.error("UserDB optout error:", error);
      res.status(500).json({ error: "Failed to set opt-out" });
    }
  });

  // Sync all user settings to Kevel (calls individual endpoints)
  app.post("/api/userdb/sync", async (req, res) => {
    try {
      const { userKey, interests, custom, optOut, segmentIds, allKnownSegmentIds } = req.body;
      if (!userKey) {
        return res.status(400).json({ error: "userKey is required" });
      }

      const results: { operation: string; success: boolean; error?: string }[] = [];

      // Sync custom properties
      if (custom && Object.keys(custom).length > 0) {
        try {
          const response = await fetch(
            `${KEVEL_USERDB_URL}/customProperties?userKey=${encodeURIComponent(userKey)}`,
            {
              method: "POST",
              headers: kevelHeaders,
              body: JSON.stringify(custom)
            }
          );
          if (!response.ok) throw new Error(`Status: ${response.status}`);
          results.push({ operation: "custom", success: true });
        } catch (e) {
          results.push({ operation: "custom", success: false, error: String(e) });
        }
      }

      // Sync interests (add each one)
      if (interests && interests.length > 0) {
        for (const interest of interests) {
          try {
            const response = await fetch(
              `${KEVEL_USERDB_URL}/interest/i.gif?userKey=${encodeURIComponent(userKey)}&interest=${encodeURIComponent(interest)}`,
              { headers: kevelHeaders }
            );
            if (!response.ok) throw new Error(`Status: ${response.status}`);
            results.push({ operation: `interest:${interest}`, success: true });
          } catch (e) {
            results.push({ operation: `interest:${interest}`, success: false, error: String(e) });
          }
        }
      }

      // Sync segments: Calculate which to remove vs add
      // allKnownSegmentIds = all segments in our UI
      // segmentIds = segments user has selected (wants to be in)
      // segmentsToRemove = allKnownSegmentIds - segmentIds
      const selectedSegments = segmentIds || [];
      const knownSegments = allKnownSegmentIds || [];
      const segmentsToRemove = knownSegments.filter((id: number) => !selectedSegments.includes(id));
      
      console.log('[Segments Sync]', { 
        userKey, 
        knownSegments, 
        selectedSegments, 
        segmentsToRemove 
      });

      // Step 1: Remove segments that are no longer selected
      // Using individual DELETE calls since Node.js fetch with body on DELETE can be problematic
      for (const segmentId of segmentsToRemove) {
        try {
          const deleteBody = JSON.stringify({ segments: [segmentId] });
          console.log('[Segment DELETE]', `${KEVEL_USERDB_URL}/segments?userKey=${userKey}`, deleteBody);
          
          // Use POST with _method override or try native DELETE with explicit options
          const deleteResponse = await fetch(
            `${KEVEL_USERDB_URL}/segments?userKey=${encodeURIComponent(userKey)}`,
            {
              method: "DELETE",
              headers: {
                "X-Adzerk-ApiKey": KEVEL_API_KEY,
                "Content-Type": "application/json"
              },
              body: deleteBody,
              // @ts-ignore - duplex is needed for Node.js fetch with body
              duplex: 'half'
            } as RequestInit
          );
          
          const deleteText = await deleteResponse.text();
          console.log('[Segment DELETE Response]', segmentId, deleteResponse.status, deleteText);
          
          if (!deleteResponse.ok) {
            throw new Error(`Status: ${deleteResponse.status} - ${deleteText}`);
          }
          results.push({ operation: `segment:remove:${segmentId}`, success: true });
        } catch (e) {
          console.error('[Segment DELETE Error]', segmentId, e);
          results.push({ operation: `segment:remove:${segmentId}`, success: false, error: String(e) });
        }
      }

      // Step 2: Add selected segments
      if (selectedSegments.length > 0) {
        try {
          const addBody = JSON.stringify({ segments: selectedSegments });
          console.log('[Segments POST]', `${KEVEL_USERDB_URL}/segments?userKey=${userKey}`, addBody);
          
          const addResponse = await fetch(
            `${KEVEL_USERDB_URL}/segments?userKey=${encodeURIComponent(userKey)}`,
            {
              method: "POST",
              headers: {
                ...kevelHeaders,
                "Content-Type": "application/json"
              },
              body: addBody
            }
          );
          
          const addText = await addResponse.text();
          console.log('[Segments POST Response]', addResponse.status, addText);
          
          if (!addResponse.ok) {
            throw new Error(`Status: ${addResponse.status} - ${addText}`);
          }
          results.push({ operation: `segments:add:${selectedSegments.join(',')}`, success: true });
        } catch (e) {
          console.error('[Segments POST Error]', e);
          results.push({ operation: "segments:add", success: false, error: String(e) });
        }
      }

      // Sync opt-out (only if true)
      if (optOut) {
        try {
          const response = await fetch(
            `${KEVEL_USERDB_URL}/optout/i.gif?userKey=${encodeURIComponent(userKey)}`,
            { headers: kevelHeaders }
          );
          if (!response.ok) throw new Error(`Status: ${response.status}`);
          results.push({ operation: "optout", success: true });
        } catch (e) {
          results.push({ operation: "optout", success: false, error: String(e) });
        }
      }

      const successCount = results.filter(r => r.success).length;
      const totalCount = results.length;
      
      if (totalCount === 0) {
        res.json({ 
          success: true, 
          message: "Nenhuma alteração para sincronizar",
          results: [] 
        });
      } else {
        res.json({ 
          success: true, 
          message: `${successCount}/${totalCount} operações concluídas`,
          results 
        });
      }
    } catch (error) {
      console.error("UserDB sync error:", error);
      res.status(500).json({ error: "Failed to sync user data" });
    }
  });
  
  app.get("/api/products", async (_req, res) => {
    try {
      const products = await storage.getProducts();
      res.json(products);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch products" });
    }
  });

  app.get("/api/promotions", async (_req, res) => {
    try {
      const promotions = await storage.getPromotions();
      res.json(promotions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch promotions" });
    }
  });

  app.get("/api/cashback-brands", async (_req, res) => {
    try {
      const brands = await storage.getCashbackBrands();
      res.json(brands);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch cashback brands" });
    }
  });

  app.get("/api/categories", async (_req, res) => {
    try {
      const categories = await storage.getCategories();
      res.json(categories);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch categories" });
    }
  });

  app.get("/api/account", async (_req, res) => {
    try {
      const accountData = await storage.getAccountData();
      res.json(accountData);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch account data" });
    }
  });

  return httpServer;
}
