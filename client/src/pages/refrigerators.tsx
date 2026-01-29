import { ChevronRight, ChevronDown, X, Grid, List, Play, Pencil, Copy, Check, Volume2, VolumeX, Pause, Maximize } from "lucide-react";
import { Link } from "wouter";
import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";

// Default Sponsored Video Request
const DEFAULT_SPONSORED_VIDEO_REQUEST = {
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

// Types for the sponsored video response
interface SponsoredVideoData {
  ctContentPlaybackId: string;
  ctThumbnailUrl: string;
  ctmediaDuration: string;
  ctbrand: string[];
  ctBrandLogo: string;
  ctimage: string[];
  ctname: string[];
  ctprice_current: number[];
  ctprice_was: number[];
  ctsavings_amount: number[];
  ctsavings_percent: number[];
  ctproduct_id: string[];
  ctproduct_link: string[];
}

interface SponsoredVideoResponse {
  user: { key: string };
  decisions: {
    "sponsored-video": {
      adId: number;
      creativeId: number;
      clickUrl: string;
      impressionUrl: string;
      contents: Array<{
        type: string;
        data: SponsoredVideoData;
        body: string;
      }>;
      events: Array<{ id: number; url: string }>;
    } | null;
  };
}

// Home Depot Logo SVG Component
function HomeDepotLogo({ className = "" }: { className?: string }) {
  return (
    <svg className={className} aria-label="The Home Depot Logo" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path fillRule="evenodd" clipRule="evenodd" d="M0.00146484 0.0017395H63.9953V63.9923H0.00146484V0.0017395Z" fill="white"></path>
      <path fillRule="evenodd" clipRule="evenodd" d="M0.00301613 0.00268237C13.3893 0.00268237 26.7687 0.00268237 40.1547 0.00268237C43.3869 0.00268237 46.6194 -0.00410357 49.8449 0.00918556C48.9511 0.91624 48.0369 1.81679 47.1369 2.72413C47.4926 3.10018 47.869 3.44966 48.2253 3.81921C49.0453 3.25484 49.9724 2.80471 50.9805 2.73063C51.8876 2.63648 52.8018 2.87172 53.6348 3.23477C53.9506 3.36907 54.2464 3.58396 54.6024 3.61761C54.9519 3.59753 55.214 3.28849 55.335 2.97917C55.4357 2.76456 55.3415 2.50896 55.1738 2.35429C54.3943 1.56826 53.6079 0.795506 52.8351 0.00918556C56.558 -0.0108895 60.2808 0.00918556 63.9971 0.00268237C63.9971 3.63118 64.0037 7.26647 63.9971 10.9018C63.2311 10.1494 62.4849 9.38311 61.7254 8.63072C61.5238 8.42206 61.195 8.31461 60.9193 8.44241C60.7378 8.52978 60.563 8.67087 60.4824 8.86569C60.3815 9.2556 60.5565 9.63844 60.7109 9.98763C61.1814 10.9823 61.3898 12.1046 61.2487 13.1999C61.1545 13.9458 60.8856 14.6781 60.4824 15.3166C60.375 15.471 60.2743 15.6321 60.1801 15.7938C60.5698 16.1295 60.8992 16.5327 61.2956 16.8621C62.1827 15.9482 63.0965 15.0545 63.9971 14.1471C63.9971 20.2149 64.0037 26.2829 63.9971 32.3507C63.8221 32.4112 63.6273 32.5322 63.4458 32.4446C63.204 32.2902 63.0225 32.0617 62.8209 31.8669C60.6436 29.703 58.4864 27.5191 56.3026 25.3623C55.4357 26.2292 54.5826 27.1026 53.7018 27.9494C54.1658 28.4734 54.6833 28.9371 55.1671 29.4409C56.9142 31.1883 58.6611 32.9354 60.4154 34.6822C60.563 34.8369 60.7378 34.9715 60.8183 35.1731C60.8452 35.3948 60.6908 35.5828 60.6303 35.7844C60.5429 36.0196 60.7313 36.3018 60.9798 36.3083C61.2015 36.349 61.3898 36.2009 61.5309 36.0533C62.3506 35.2265 63.1771 34.4068 63.9971 33.5869C63.9971 43.7203 63.9971 53.8601 63.9971 63.9933C53.8635 63.9933 43.7228 63.9933 33.5824 63.9933C34.362 63.214 35.1416 62.441 35.9211 61.6614C33.2669 59.0141 30.6191 56.3664 27.9713 53.7123C27.1046 54.5455 26.2713 55.4124 25.4112 56.2522C25.2296 56.4405 25.028 56.6217 24.9409 56.8771C24.9005 57.1256 25.129 57.3608 25.3707 57.3744C25.5859 57.3476 25.7672 57.2062 25.9823 57.1592C26.1704 57.1462 26.3185 57.2938 26.4526 57.4148C28.0253 59.0005 29.6045 60.5731 31.1838 62.1523C31.5799 62.5685 32.0103 62.9448 32.3795 63.3752C32.5478 63.5632 32.4336 63.8049 32.3394 63.9933C26.2713 63.9933 20.2098 63.9933 14.1488 63.9933C15.5798 62.562 17.0114 61.1307 18.4425 59.6994C18.7111 59.4441 18.9868 59.1487 19.027 58.7588C19.0875 58.3086 18.6308 57.8582 18.1804 57.9524C17.804 58.0261 17.4952 58.3219 17.1053 58.3219C16.8568 58.3018 16.6684 58.1203 16.5005 57.9591C13.0799 54.5455 9.66641 51.1254 6.25262 47.7115C6.02415 47.4833 5.74874 47.2617 5.66787 46.932C5.65458 46.5426 5.92999 46.2265 6.03094 45.8705C6.15846 45.4204 5.73517 44.9296 5.27794 44.9635C4.96238 44.9836 4.68018 45.1648 4.46528 45.3868C2.98672 46.8853 1.48158 48.3635 0.00301613 49.8621C-0.00377016 33.2442 0.00301613 16.6203 0.00301613 0.00268237Z" fill="#F96302"></path>
      <path fillRule="evenodd" clipRule="evenodd" d="M46.1623 3.69177C46.2228 3.62475 46.3302 3.56396 46.3908 3.6649C51.0744 8.34155 55.7584 13.0253 60.4355 17.7087C58.7958 19.3483 57.1496 20.9945 55.5098 22.6409C55.2947 22.8425 55.0325 23.0105 54.737 23.0306C54.327 23.0645 53.917 22.6947 53.9507 22.2779C53.9643 21.8682 54.3135 21.5524 54.3203 21.1356C54.3338 20.8735 54.1322 20.679 53.9643 20.4971C50.49 17.0301 47.0224 13.5563 43.5482 10.0819C43.3533 9.89383 43.1384 9.65859 42.8427 9.67894C42.4058 9.68545 42.0767 10.0886 41.6333 10.0417C41.3777 10.0482 41.1693 9.84661 41.0418 9.63851C40.867 9.27575 41.0282 8.8389 41.2906 8.57029C42.9167 6.94393 44.5429 5.31785 46.1623 3.69177Z" fill="white"></path>
      <path fillRule="evenodd" clipRule="evenodd" d="M52.9097 5.05553C53.044 4.807 53.2993 4.57854 53.6015 4.61869C53.9373 4.64583 54.1793 4.92094 54.4009 5.1429C55.7448 6.49358 57.0885 7.83748 58.4321 9.18138C58.6874 9.4302 58.9896 9.67195 59.0501 10.0415C59.0837 10.4243 58.7343 10.767 58.3648 10.8075C58.0558 10.8143 57.7737 10.6463 57.5052 10.4984C56.9338 10.1625 56.289 9.89363 55.6103 9.92727C55.2609 9.92049 54.9253 10.0616 54.6093 10.2027C54.2398 9.80626 53.8166 9.45028 53.4672 9.04029C53.5746 8.73804 53.7157 8.44907 53.736 8.12617C53.7832 7.39414 53.4875 6.69518 53.1178 6.0836C52.9298 5.78134 52.7819 5.40472 52.9097 5.05553Z" fill="white"></path>
      <path fillRule="evenodd" clipRule="evenodd" d="M58.4443 60.1972C58.4443 58.9916 59.4222 58.1023 60.5778 58.1023C61.7224 58.1023 62.7 58.9916 62.7 60.1972C62.7 61.4141 61.7224 62.3034 60.5778 62.3034C59.4222 62.3034 58.4443 61.4141 58.4443 60.1972Z" fill="white"></path>
    </svg>
  );
}

// JSON Syntax Highlighter Component
function JsonHighlight({ json, editable, onChange }: { json: string; editable?: boolean; onChange?: (value: string) => void }) {
  const highlightJson = (text: string) => {
    const escaped = text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
    
    return escaped
      .replace(/"([^"]+)":/g, '<span class="text-[#F96302]">"$1"</span>:') // keys - orange
      .replace(/: "([^"]*)"/g, ': <span class="text-[#22863A]">"$1"</span>') // string values - green
      .replace(/: (\d+\.?\d*)/g, ': <span class="text-[#0550AE]">$1</span>') // numbers - blue
      .replace(/: (true)/g, ': <span class="text-[#0550AE]">$1</span>') // true - blue
      .replace(/: (false)/g, ': <span class="text-[#CF222E]">$1</span>') // false - red
      .replace(/: (null)/g, ': <span class="text-[#6E7781]">$1</span>'); // null - gray
  };

  if (editable && onChange) {
    return (
      <div className="relative w-full h-full">
        <pre 
          className="absolute inset-0 text-[12px] font-mono leading-relaxed whitespace-pre pointer-events-none overflow-auto p-0 m-0"
          dangerouslySetInnerHTML={{ __html: highlightJson(json) }}
        />
        <textarea
          value={json}
          onChange={(e) => onChange(e.target.value)}
          className="absolute inset-0 w-full h-full bg-transparent text-[12px] font-mono text-transparent caret-gray-800 focus:outline-none resize-none leading-relaxed selection:bg-orange-200 p-0 m-0"
          spellCheck={false}
        />
      </div>
    );
  }

  return (
    <pre 
      className="text-[12px] font-mono leading-relaxed whitespace-pre"
      dangerouslySetInnerHTML={{ __html: highlightJson(json) }}
    />
  );
}

// Ad Request Editor Modal - Home Depot styled
function AdRequestEditorModal({ 
  config, 
  onSave, 
  onClose,
  lastResponse
}: { 
  config: typeof DEFAULT_SPONSORED_VIDEO_REQUEST;
  onSave: (config: typeof DEFAULT_SPONSORED_VIDEO_REQUEST, rawResponse?: SponsoredVideoResponse) => void;
  onClose: () => void;
  lastResponse: SponsoredVideoResponse | null;
}) {
  const [requestJson, setRequestJson] = useState(() => JSON.stringify(config, null, 2));
  const [responseJson, setResponseJson] = useState<string>(lastResponse ? JSON.stringify(lastResponse, null, 2) : "");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<'request' | 'response' | null>(null);

  const handleTest = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const parsedRequest = JSON.parse(requestJson);
      const response = await fetch("/api/ads/sponsored-video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customRequest: parsedRequest })
      });
      
      if (!response.ok) throw new Error(`API error: ${response.status}`);
      
      const data = await response.json();
      setResponseJson(JSON.stringify(data, null, 2));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to fetch");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = () => {
    try {
      const parsedConfig = JSON.parse(requestJson);
      const parsedResponse = responseJson ? JSON.parse(responseJson) : undefined;
      onSave(parsedConfig, parsedResponse);
      onClose();
    } catch (e) {
      setError("Invalid JSON format");
    }
  };

  const handleCopy = async (type: 'request' | 'response') => {
    const text = type === 'request' ? requestJson : responseJson;
    await navigator.clipboard.writeText(text);
    setCopied(type);
    setTimeout(() => setCopied(null), 2000);
  };

  const handleReset = () => {
    setRequestJson(JSON.stringify(DEFAULT_SPONSORED_VIDEO_REQUEST, null, 2));
  };

  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-center justify-center py-10 px-[120px] bg-black/40 backdrop-blur-sm">
      <div 
        className="w-full h-full max-h-[85vh] bg-white rounded-2xl flex flex-col overflow-hidden"
        style={{
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(0, 0, 0, 0.05), 0 10px 15px -3px rgba(249, 99, 2, 0.1)'
        }}
      >
        {/* Header */}
        <div className="bg-gradient-to-b from-white to-gray-50/50 px-5 pt-5 pb-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <button onClick={onClose} className="p-2 -ml-2 hover:bg-gray-100 rounded-lg transition-colors">
              <X size={22} className="text-gray-500" />
            </button>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 bg-[#F96302] text-white text-[11px] font-bold rounded-md shadow-sm">POST</span>
              <span className="text-gray-700 text-[15px] font-semibold">Sponsored Video API</span>
            </div>
            <button 
              onClick={handleSave}
              className="px-5 py-2 bg-[#F96302] hover:bg-[#e55a02] rounded-lg text-white text-[13px] font-semibold transition-colors shadow-sm"
            >
              Save & Apply
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 flex overflow-hidden">
          {/* Request Panel */}
          <div className="w-1/2 flex flex-col border-r border-gray-200">
            <div className="flex items-center justify-between px-4 py-3 bg-gray-50/80 border-b border-gray-100">
              <span className="text-gray-700 text-[13px] font-semibold">Request</span>
              <div className="flex items-center gap-2">
                <button 
                  onClick={handleReset}
                  className="px-2.5 py-1 text-gray-500 text-[11px] hover:bg-gray-200 rounded-md transition-colors"
                >
                  Reset
                </button>
                <button 
                  onClick={() => handleCopy('request')}
                  className="p-1.5 hover:bg-gray-200 rounded-md transition-colors"
                >
                  {copied === 'request' ? <Check size={16} className="text-green-600" /> : <Copy size={16} className="text-gray-400" />}
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-auto p-4 bg-[#FAFBFC]">
              <JsonHighlight json={requestJson} editable onChange={setRequestJson} />
            </div>
            
            {/* Test Button */}
            <div className="p-4 bg-white border-t border-gray-100">
              <button
                onClick={handleTest}
                disabled={isLoading}
                className="w-full py-3 bg-[#F96302] hover:bg-[#e55a02] text-white rounded-xl font-semibold flex items-center justify-center gap-2 disabled:opacity-50 text-[14px] transition-colors shadow-md hover:shadow-lg"
              >
                <Play size={16} />
                {isLoading ? "Sending..." : "Send Request"}
              </button>
            </div>
          </div>

          {/* Response Panel */}
          <div className="w-1/2 flex flex-col">
            <div className="flex items-center justify-between px-4 py-3 bg-gray-50/80 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <span className="text-gray-700 text-[13px] font-semibold">Response</span>
                {responseJson && !error && (
                  <span className="px-2 py-0.5 bg-green-100 text-green-700 text-[10px] font-semibold rounded-md">200 OK</span>
                )}
                {error && (
                  <span className="px-2 py-0.5 bg-red-100 text-red-700 text-[10px] font-semibold rounded-md">Error</span>
                )}
              </div>
              <button 
                onClick={() => handleCopy('response')}
                className="p-1.5 hover:bg-gray-200 rounded-md transition-colors"
                disabled={!responseJson}
              >
                {copied === 'response' ? <Check size={16} className="text-green-600" /> : <Copy size={16} className="text-gray-400" />}
              </button>
            </div>
            <div className="flex-1 overflow-auto p-4 bg-[#FAFBFC]">
              {isLoading ? (
                <div className="flex items-center justify-center h-full">
                  <div className="text-gray-400 text-[13px]">Loading...</div>
                </div>
              ) : error ? (
                <div className="text-red-600 text-[13px] font-mono">{error}</div>
              ) : responseJson ? (
                <JsonHighlight json={responseJson} />
              ) : (
                <div className="flex items-center justify-center h-full">
                  <div className="text-gray-400 text-[13px]">Click "Send Request" to see response</div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer Info */}
        <div className="px-5 py-3 bg-gradient-to-t from-gray-50 to-white border-t border-gray-100 flex items-center justify-between">
          <span className="text-gray-500 text-[11px]">
            Endpoint: <span className="text-[#F96302] font-mono font-medium">POST /api/ads/sponsored-video</span>
          </span>
          <span className="text-gray-400 text-[11px]">
            Save applies changes and updates the rendered ad
          </span>
        </div>
      </div>
    </div>,
    document.body
  );
}

// Sponsored Video Module Component
function SponsoredVideoModule() {
  const [adData, setAdData] = useState<SponsoredVideoResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showEditor, setShowEditor] = useState(false);
  const [requestConfig, setRequestConfig] = useState(DEFAULT_SPONSORED_VIDEO_REQUEST);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [showControls, setShowControls] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Fetch ad data on mount
  useEffect(() => {
    fetchAd();
  }, []);

  const fetchAd = async (customConfig?: typeof DEFAULT_SPONSORED_VIDEO_REQUEST) => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/ads/sponsored-video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customRequest: customConfig || requestConfig })
      });
      
      if (!response.ok) throw new Error("Failed to fetch");
      
      const data = await response.json();
      setAdData(data);
      
      // Fire impression pixel
      if (data.decisions?.["sponsored-video"]?.impressionUrl) {
        const img = new Image();
        img.src = data.decisions["sponsored-video"].impressionUrl;
      }
    } catch (error) {
      console.error("Failed to fetch sponsored video ad:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveConfig = (config: typeof DEFAULT_SPONSORED_VIDEO_REQUEST, rawResponse?: SponsoredVideoResponse) => {
    setRequestConfig(config);
    if (rawResponse) {
      setAdData(rawResponse);
    } else {
      fetchAd(config);
    }
  };

  const handlePlayPause = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleMuteToggle = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const decision = adData?.decisions?.["sponsored-video"];
  const contentData = decision?.contents?.[0]?.data;
  
  if (isLoading) {
    return (
      <div className="px-4 py-4 min-[1650px]:px-[calc((100%-1600px)/2+16px)]">
        <div className="h-6 w-48 bg-gray-200 rounded mb-3 animate-pulse"></div>
        <div className="grid grid-cols-5 gap-4 animate-pulse">
          <div className="col-span-2 aspect-square bg-gray-800 rounded-lg"></div>
          <div className="aspect-square bg-gray-200 rounded-lg"></div>
          <div className="aspect-square bg-gray-200 rounded-lg"></div>
          <div className="aspect-square bg-gray-200 rounded-lg"></div>
        </div>
      </div>
    );
  }

  if (!decision || !contentData) {
    return null;
  }

  // Build video URL from playback ID
  const videoUrl = `https://stream.video-assets.kevel.com/${contentData.ctContentPlaybackId}/medium.mp4`;
  const brandLogoUrl = `https://static.adzerk.net/Advertisers/${contentData.ctBrandLogo}`;

  return (
    <>
      {/* Editor Modal */}
      {showEditor && (
        <AdRequestEditorModal
          config={requestConfig}
          onSave={handleSaveConfig}
          onClose={() => setShowEditor(false)}
          lastResponse={adData}
        />
      )}

      {/* Sponsored Video Unit */}
      <div className="px-4 py-4 min-[1650px]:px-[calc((100%-1600px)/2+16px)]">
        {/* Header */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-gray-500 font-medium">Sponsored</span>
            <span className="text-gray-300">|</span>
            <img 
              src={brandLogoUrl}
              alt={contentData.ctbrand?.[0] || "Brand"}
              className="h-5 object-contain"
              onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
            />
            <span className="text-[13px] font-semibold text-gray-800">{contentData.ctbrand?.[0]}</span>
          </div>
          <button
            onClick={() => setShowEditor(true)}
            className="flex items-center gap-1.5 px-2.5 py-1 bg-[#F96302] text-white rounded text-[11px] font-medium hover:bg-[#e55a02] transition-colors"
          >
            <Pencil size={12} />
            ADR
          </button>
        </div>

        {/* Video + Products grid */}
        <div className="grid grid-cols-5 gap-4">
          {/* Video - spans 2 columns, same height as cards */}
          <div 
            className="col-span-2 relative bg-black rounded-lg overflow-hidden cursor-pointer group"
            onMouseEnter={() => setShowControls(true)}
            onMouseLeave={() => setShowControls(false)}
            onClick={handlePlayPause}
          >
            {/* This wrapper matches the card height (aspect-square + padding + text content height) */}
            <div className="aspect-square flex items-center justify-center">
              <video
                ref={videoRef}
                src={videoUrl}
                poster={contentData.ctThumbnailUrl}
                muted={isMuted}
                playsInline
                autoPlay
                loop
                className="w-full h-full object-contain"
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
              />
            </div>
            
            {!isPlaying && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                <div className="w-14 h-14 rounded-full bg-[#F96302] flex items-center justify-center shadow-lg hover:scale-110 transition-transform">
                  <Play size={24} className="text-white ml-1" fill="white" />
                </div>
              </div>
            )}

            {(showControls || isPlaying) && (
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-3 flex items-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={(e) => { e.stopPropagation(); handlePlayPause(); }} className="text-white hover:text-[#F96302]">
                  {isPlaying ? <Pause size={18} /> : <Play size={18} />}
                </button>
                <button onClick={(e) => { e.stopPropagation(); handleMuteToggle(); }} className="text-white hover:text-[#F96302]">
                  {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
                </button>
                <div className="flex-1" />
                <button onClick={(e) => { e.stopPropagation(); videoRef.current?.requestFullscreen(); }} className="text-white hover:text-[#F96302]">
                  <Maximize size={18} />
                </button>
              </div>
            )}

            <div className="absolute top-2 right-2 bg-black/70 text-white text-[11px] px-2 py-0.5 rounded">
              {contentData.ctmediaDuration}
            </div>
          </div>

          {/* 3 Product Cards - each takes 1 column */}
          {contentData.ctname?.slice(0, 3).map((name, idx) => {
            const price = contentData.ctprice_current?.[idx] || 0;
            const originalPrice = contentData.ctprice_was?.[idx] || 0;
            const savings = originalPrice > price ? originalPrice - price : 0;
            const savingsPercent = originalPrice > price ? Math.round((savings / originalPrice) * 100) : 0;
            const image = contentData.ctimage?.[idx] || "";
            const productLink = contentData.ctproduct_link?.[idx] || "#";
            const brand = contentData.ctbrand?.[0] || "";

            return (
              <a
                key={idx}
                href={productLink}
                onClick={(e) => {
                  e.preventDefault();
                  if (decision.clickUrl) fetch(decision.clickUrl, { mode: 'no-cors' }).catch(() => {});
                }}
                className="bg-white border border-gray-200 rounded-lg p-3 hover:shadow-lg transition-shadow cursor-pointer group relative"
              >
                {/* Badges */}
                <div className="absolute top-2 left-2 z-10 flex flex-col gap-1">
                  {savingsPercent > 0 && (
                    <span className="inline-block px-2 py-0.5 text-[10px] font-bold rounded bg-[#FFEB3B] text-gray-900">
                      Save {savingsPercent}%
                    </span>
                  )}
                </div>
                
                {/* Sponsored label */}
                <span className="absolute top-2 right-2 text-[9px] text-gray-400 z-10">Sponsored</span>
                
                {/* Image */}
                <div className="aspect-square bg-white rounded mb-3 flex items-center justify-center overflow-hidden p-2">
                  <img 
                    src={image}
                    alt={name}
                    className="max-w-full max-h-full object-contain group-hover:scale-105 transition-transform duration-300"
                  />
                </div>

                {/* Brand */}
                <p className="text-[11px] text-gray-500 uppercase tracking-wide mb-0.5">{brand}</p>

                {/* Name */}
                <h3 className="text-[13px] text-gray-900 leading-tight line-clamp-2 mb-2 min-h-[36px] group-hover:text-[#F96302] transition-colors">
                  {name}
                </h3>

                {/* Price */}
                <div className="mb-1">
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-[11px] text-gray-600">$</span>
                    <span className="text-[22px] font-bold text-gray-900 leading-none">{price.toLocaleString()}</span>
                  </div>
                  {savings > 0 && (
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-[12px] text-gray-500 line-through">${originalPrice.toLocaleString()}</span>
                      <span className="text-[12px] text-[#C41230] font-medium">Save ${savings.toLocaleString()}</span>
                    </div>
                  )}
                </div>

                {/* Delivery */}
                <div className="text-[11px] text-green-700 flex items-center gap-1">
                  <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  Free Delivery
                </div>
              </a>
            );
          })}
        </div>
      </div>
    </>
  );
}

// Sample refrigerator products with REAL Home Depot images
const refrigeratorProducts = [
  {
    id: 1,
    name: "27 cu. ft. French Door Refrigerator in Fingerprint Resistant Stainless Steel",
    brand: "Samsung",
    price: 1499,
    originalPrice: 2099,
    rating: 4.5,
    reviews: 2847,
    image: "https://images.thdstatic.com/productImages/30bf95ad-ab56-4a77-9689-90945750391e/svn/fingerprint-resistant-stainless-steel-samsung-french-door-refrigerators-rf27t5201sr-64_600.jpg",
    badge: "Top Rated",
    delivery: "Free Delivery",
  },
  {
    id: 2,
    name: "25.6 cu. ft. French Door Refrigerator in Stainless Steel",
    brand: "GE",
    price: 1398,
    originalPrice: 1999,
    rating: 4.3,
    reviews: 1523,
    image: "https://images.thdstatic.com/productImages/30bf95ad-ab56-4a77-9689-90945750391e/svn/fingerprint-resistant-stainless-steel-samsung-french-door-refrigerators-rf27t5201sr-64_600.jpg",
    badge: "Best Seller",
    delivery: "Free Delivery",
  },
  {
    id: 3,
    name: "23 cu. ft. Counter Depth French Door Refrigerator with Craft Ice",
    brand: "LG",
    price: 2499,
    originalPrice: 3199,
    rating: 4.6,
    reviews: 987,
    image: "https://images.thdstatic.com/productImages/30bf95ad-ab56-4a77-9689-90945750391e/svn/fingerprint-resistant-stainless-steel-samsung-french-door-refrigerators-rf27t5201sr-64_600.jpg",
    badge: "New",
    delivery: "Free Delivery",
  },
  {
    id: 4,
    name: "20 cu. ft. Top Freezer Refrigerator in White",
    brand: "Whirlpool",
    price: 698,
    originalPrice: 899,
    rating: 4.2,
    reviews: 3241,
    image: "https://images.thdstatic.com/productImages/30bf95ad-ab56-4a77-9689-90945750391e/svn/fingerprint-resistant-stainless-steel-samsung-french-door-refrigerators-rf27t5201sr-64_600.jpg",
    badge: null,
    delivery: "Free Delivery",
  },
  {
    id: 5,
    name: "Side by Side Refrigerator 36 in. 28.4 cu. ft. in Stainless Steel",
    brand: "KitchenAid",
    price: 1899,
    originalPrice: 2399,
    rating: 4.4,
    reviews: 654,
    image: "https://images.thdstatic.com/productImages/30bf95ad-ab56-4a77-9689-90945750391e/svn/fingerprint-resistant-stainless-steel-samsung-french-door-refrigerators-rf27t5201sr-64_600.jpg",
    badge: "Top Rated",
    delivery: "Free Delivery",
  },
  {
    id: 6,
    name: "18.7 cu. ft. Bottom Freezer Refrigerator in Stainless Steel",
    brand: "GE",
    price: 999,
    originalPrice: 1299,
    rating: 4.1,
    reviews: 1876,
    image: "https://images.thdstatic.com/productImages/30bf95ad-ab56-4a77-9689-90945750391e/svn/fingerprint-resistant-stainless-steel-samsung-french-door-refrigerators-rf27t5201sr-64_600.jpg",
    badge: null,
    delivery: "Free Delivery",
  },
  {
    id: 7,
    name: "26 cu. ft. Smart Counter-Depth MAX French Door Refrigerator",
    brand: "LG",
    price: 2299,
    originalPrice: 2999,
    rating: 4.7,
    reviews: 1245,
    image: "https://images.thdstatic.com/productImages/30bf95ad-ab56-4a77-9689-90945750391e/svn/fingerprint-resistant-stainless-steel-samsung-french-door-refrigerators-rf27t5201sr-64_600.jpg",
    badge: "Top Rated",
    delivery: "Free Delivery",
  },
  {
    id: 8,
    name: "28 cu. ft. 4-Door French Door Refrigerator in Stainless Steel",
    brand: "Samsung",
    price: 2199,
    originalPrice: 2799,
    rating: 4.4,
    reviews: 2156,
    image: "https://images.thdstatic.com/productImages/30bf95ad-ab56-4a77-9689-90945750391e/svn/fingerprint-resistant-stainless-steel-samsung-french-door-refrigerators-rf27t5201sr-64_600.jpg",
    badge: "Best Seller",
    delivery: "Free Delivery",
  },
];

// Filter categories
const filterCategories = [
  { name: "Refrigerator Type", options: ["French Door", "Side by Side", "Top Freezer", "Bottom Freezer", "Mini Fridges"] },
  { name: "Brand", options: ["Samsung", "LG", "GE", "Whirlpool", "KitchenAid", "Frigidaire"] },
  { name: "Price", options: ["$0 - $500", "$500 - $1000", "$1000 - $1500", "$1500 - $2000", "$2000+"] },
  { name: "Capacity (cu. ft.)", options: ["Less than 18", "18 - 22", "22 - 26", "26 - 30", "30+"] },
  { name: "Features", options: ["Ice Maker", "Water Dispenser", "Smart/WiFi", "Counter Depth", "Fingerprint Resistant"] },
];

export default function Refrigerators() {
  return (
    <div className="flex flex-col min-h-screen bg-white">
      {/* Top Orange Banner */}
      <div className="bg-[#F96302] py-1 text-center w-full">
        <span className="text-white text-[13px] font-medium">#1 Home Improvement Retailer</span>
      </div>

      {/* Header */}
      <header className="bg-white w-full border-b border-gray-200">
        <div className="flex items-center px-4 pt-4 pb-4 gap-2 lg:gap-6 min-[1650px]:px-[calc((100%-1600px)/2+16px)]">
          {/* Logo */}
          <Link href="/">
            <HomeDepotLogo className="w-11 lg:w-16 h-11 lg:h-16 flex-shrink-0" />
          </Link>

          {/* Store & Delivery Info - Desktop only */}
          <div className="hidden lg:flex items-center gap-6">
            <button className="flex items-center gap-2 text-gray-900 hover:text-[#F96302] transition-colors">
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path d="M15.75 9v2.25h-7.5V9h7.5Z"/>
                <path d="M3.33 4.08C5.449 1.96 8.752.75 12 .75s6.551 1.21 8.67 3.33l.33.329V6.75h3V22.5H0V6.75h3V4.409l.33-.33Zm1.92 1.282V9h-3v11.25H9V15h6v5.25h6.75V9h-3V5.362C17.1 3.91 14.574 3 12 3s-5.1.91-6.75 2.362Z"/>
              </svg>
              <span className="text-[15px] truncate max-w-[8.9rem]">Lincoln & Mccormick</span>
              <span className="text-[15px] font-bold text-green-600">10PM</span>
            </button>
            <button className="flex items-center gap-2 text-gray-900 hover:text-[#F96302] transition-colors">
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path d="M0 2.25h13.5v3h5.003l.838 3.35 3.622 1.812A1.875 1.875 0 0 1 24 12.088v6.662h-3.27a3.376 3.376 0 0 1-6.72-.125H9.74a3.375 3.375 0 0 1-6.72.125H0V2.25Zm14.656 14.125A3.37 3.37 0 0 1 17.375 15c1.17 0 2.201.595 2.807 1.5h1.568v-4.18l-4.34-2.17-.663-2.65H13.5v8.875h1.156Zm-3.406 0V4.5h-9v12h1.318A3.372 3.372 0 0 1 6.375 15a3.37 3.37 0 0 1 2.719 1.375h2.156Z"/>
              </svg>
              <span className="text-[15px]">60659</span>
            </button>
          </div>

          {/* Search Bar */}
          <div className="flex-1">
            <form className="relative flex items-center w-full h-11 bg-gray-100 rounded-lg overflow-hidden">
              <input
                type="search"
                placeholder="What can we help you find today?"
                defaultValue="refrigerator"
                className="flex-1 h-full bg-transparent pl-4 pr-2 text-[15px] placeholder:text-gray-600 focus:outline-none"
              />
              <button 
                type="submit"
                className="h-full px-4 bg-[#F96302] hover:bg-[#e55a02] transition-colors flex items-center justify-center"
              >
                <svg className="w-5 h-5 fill-white" viewBox="0 0 24 24">
                  <path d="M15.375 16.966A9.46 9.46 0 0 1 9.5 19 9.5 9.5 0 1 1 19 9.5a9.46 9.46 0 0 1-2.034 5.875l7.012 7.012-1.59 1.591-7.013-7.012ZM16.75 9.5a7.25 7.25 0 1 0-14.5 0 7.25 7.25 0 0 0 14.5 0Z"/>
                </svg>
              </button>
            </form>
          </div>

          {/* Nav Buttons - Desktop */}
          <div className="hidden lg:flex items-center gap-6">
            <NavButton label="Shop All" />
            <NavButton label="Services" />
            <NavButton label="DIY" />
            <NavButton label="Log In" />
            <Link href="/cart" className="flex flex-col items-center gap-1 hover:text-[#F96302] transition-colors text-gray-700">
              <svg className="w-6 h-6 fill-current" viewBox="0 0 24 24">
                <path d="M0 2.25h2.25V16.5H.75v2.25h3.266A3.001 3.001 0 1 0 9 21c0-.896-.393-1.7-1.016-2.25h9.032A3.001 3.001 0 1 0 22 21c0-.896-.393-1.7-1.016-2.25H24V16.5H4.5V1.125C4.5.504 3.996 0 3.375 0H0v2.25Z"/>
              </svg>
              <span className="text-[15px]">Cart</span>
            </Link>
          </div>

          {/* Cart - Mobile only */}
          <div className="lg:hidden">
            <Link href="/cart" className="flex items-center text-gray-700 hover:text-[#F96302]">
              <svg className="w-6 h-6 fill-current" viewBox="0 0 24 24">
                <path d="M0 2.25h2.25V16.5H.75v2.25h3.266A3.001 3.001 0 1 0 9 21c0-.896-.393-1.7-1.016-2.25h9.032A3.001 3.001 0 1 0 22 21c0-.896-.393-1.7-1.016-2.25H24V16.5H4.5V1.125C4.5.504 3.996 0 3.375 0H0v2.25Z"/>
              </svg>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 bg-[#f5f5f5]">
        {/* Breadcrumb */}
        <div className="px-4 py-2.5 bg-white border-b border-gray-200 min-[1650px]:px-[calc((100%-1600px)/2+16px)]">
          <nav className="flex items-center gap-1.5 text-[12px]">
            <Link href="/" className="text-[#0066CC] hover:underline">Home</Link>
            <ChevronRight size={12} className="text-gray-400" />
            <Link href="#" className="text-[#0066CC] hover:underline">Appliances</Link>
            <ChevronRight size={12} className="text-gray-400" />
            <span className="text-gray-700">Refrigerators</span>
          </nav>
        </div>

        {/* Page Header with Get It Fast */}
        <div className="px-4 py-4 bg-white border-b border-gray-200 min-[1650px]:px-[calc((100%-1600px)/2+16px)]">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <h1 className="text-[28px] font-bold text-gray-900 uppercase tracking-tight">Refrigerators</h1>
              <p className="text-gray-600 text-[14px] mt-0.5">{refrigeratorProducts.length * 100}+ Results</p>
            </div>
            
            {/* Get It Fast - Pills */}
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[13px] font-medium text-gray-700 mr-1">Get It Fast:</span>
              <button className="px-3 py-1.5 bg-white border border-gray-300 rounded-full text-[12px] font-medium hover:border-[#F96302] hover:text-[#F96302] transition-colors flex items-center gap-1.5">
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm0 21.75c-5.385 0-9.75-4.365-9.75-9.75S6.615 2.25 12 2.25s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75zM15.375 9v2.25h-7.5V9h7.5z"/>
                </svg>
                In Stock at Store Today
              </button>
              <button className="px-3 py-1.5 bg-white border border-gray-300 rounded-full text-[12px] font-medium hover:border-[#F96302] hover:text-[#F96302] transition-colors flex items-center gap-1.5">
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M20 8h-3V4H3c-1.1 0-2 .9-2 2v11h2c0 1.66 1.34 3 3 3s3-1.34 3-3h6c0 1.66 1.34 3 3 3s3-1.34 3-3h2v-5l-3-4zM6 18.5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm13.5-9l1.96 2.5H17V9.5h2.5zm-1.5 9c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z"/>
                </svg>
                Free 2-Day Delivery
              </button>
              <button className="px-3 py-1.5 bg-white border border-gray-300 rounded-full text-[12px] font-medium hover:border-[#F96302] hover:text-[#F96302] transition-colors flex items-center gap-1.5">
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19 7h-8v6h8V7zm-2 4h-4V9h4v2zm4-8H3C1.9 3 1 3.9 1 5v12c0 1.1.9 2 2 2h5v2h8v-2h5c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 14H3V5h18v12z"/>
                </svg>
                Same-Day Delivery
              </button>
            </div>
          </div>
        </div>

        {/* Sponsored Banner - Matching actual THD sponsored ad styling */}
        <div className="px-4 py-4 min-[1650px]:px-[calc((100%-1600px)/2+16px)]">
          <div 
            className="bg-white rounded-[24px] overflow-hidden flex items-stretch"
            style={{ border: '1px solid #999', height: '150px' }}
          >
            {/* Left product image */}
            <div className="w-[129px] flex-shrink-0 relative overflow-hidden hidden md:block">
              <img 
                src="https://cdn.revjet.com/s3/csp/3418/1766176577650/5eb27fd0-dd1a-11f0-b06e-df33ba3218f4.jpeg"
                alt="LG Refrigerator"
                className="absolute top-[-10px] left-0 w-[129px] h-[172px] object-cover"
              />
            </div>
            
            {/* Content area */}
            <div className="flex-1 flex items-center bg-white px-4 md:px-6 gap-4 md:gap-8">
              {/* Left content: Sponsored + Logo */}
              <div className="flex flex-col justify-center">
                <span className="text-[12px] text-gray-500 font-sans mb-1">Sponsored</span>
                <img 
                  src="https://cdn.revjet.com/s3/csp/3418/1760990179588/d8912d20-adee-11f0-b249-37dc5ea3889c.png"
                  alt="LG"
                  className="w-[100px] md:w-[152px] h-auto object-contain"
                />
              </div>
              
              {/* Middle content: Headline + Subhead */}
              <div className="flex-1 hidden lg:block">
                <h3 className="text-[24px] xl:text-[32px] font-bold text-gray-900 uppercase leading-tight" style={{ fontFamily: "'HelveticaNeueLTPro77BoldCondensed', Arial, sans-serif" }}>
                  LG CRAFT ICE™ FRIDGES FROM $1299
                </h3>
                <p className="text-gray-900 text-[14px] xl:text-[16px] leading-[1.46] mt-1" style={{ fontFamily: "'HelveticaNeueLTPro55Roman', Arial, sans-serif" }}>
                  Chill Your Beverages from the Dispenser with Mini Craft Ice<sup className="text-[8px]">™</sup>
                </p>
              </div>
              
              {/* CTA Button */}
              <a 
                href="#" 
                className="flex items-center justify-center hover:opacity-80 transition-opacity flex-shrink-0"
              >
                <img 
                  src="https://cdn.revjet.com/s3/csp/3418/1764106187704/Shop_Now_Default_Stencil_CTA.svg"
                  alt="Shop Now"
                  className="w-[92px] h-[40px]"
                />
              </a>
              
              {/* 2 Year Warranty Badge */}
              <div className="hidden xl:block flex-shrink-0">
                <img 
                  src="https://cdn.revjet.com/s3/csp/3418/1762379263054/2-YEARS-ThinQ-Limited-Warranty-Badge_(1).png"
                  alt="2 Years ThinQ Limited Warranty"
                  className="w-[134px] h-[113px] object-contain"
                />
              </div>
            </div>
            
            {/* Right product image */}
            <div className="w-[150px] md:w-[218px] flex-shrink-0 relative overflow-hidden">
              <img 
                src="https://cdn.revjet.com/s3/csp/3418/1766176596475/69ebbab0-dd1a-11f0-b06e-df33ba3218f4.jpeg"
                alt="LG French Door Refrigerator"
                className="absolute top-[-18px] left-0 w-[150px] md:w-[218px] h-[180px] md:h-[213px] object-cover"
              />
            </div>
          </div>
        </div>

        {/* Sponsored Video Module */}
        <SponsoredVideoModule />

        {/* Shop by Type */}
        <div className="px-4 py-5 bg-white border-b border-gray-200 min-[1650px]:px-[calc((100%-1600px)/2+16px)]">
          <h2 className="text-[16px] font-bold text-gray-900 mb-4">Shop Refrigerators by Type</h2>
          <div className="grid grid-cols-3 md:grid-cols-5 lg:grid-cols-6 gap-3">
            {[
              { name: "French Door", count: "245", image: "https://images.thdstatic.com/productImages/30bf95ad-ab56-4a77-9689-90945750391e/svn/fingerprint-resistant-stainless-steel-samsung-french-door-refrigerators-rf27t5201sr-64_145.jpg" },
              { name: "Side by Side", count: "98", image: "https://images.thdstatic.com/productImages/b8c7d6e5-f4a3-2b1c-0d9e-8f7a6b5c4d3e/svn/stainless-steel-kitchenaid-side-by-side-refrigerators-krsf705hps-64_145.jpg" },
              { name: "Top Freezer", count: "156", image: "https://images.thdstatic.com/productImages/a9b8c7d6-e5f4-3a2b-1c0d-9e8f7a6b5c4d/svn/white-whirlpool-top-freezer-refrigerators-wrt311fzdw-64_145.jpg" },
              { name: "Bottom Freezer", count: "87", image: "https://images.thdstatic.com/productImages/c7d6e5f4-a3b2-1c0d-9e8f-7a6b5c4d3e2f/svn/stainless-steel-ge-bottom-freezer-refrigerators-gbe21dskss-64_145.jpg" },
              { name: "Mini Fridges", count: "312", image: "https://images.thdstatic.com/productImages/mini-fridge-category-64_145.jpg" },
              { name: "Counter Depth", count: "78", image: "https://images.thdstatic.com/productImages/e1c0b9d8-7f6e-5a4b-3c2d-1e0f9a8b7c6d/svn/printproof-stainless-steel-lg-french-door-refrigerators-lrfxc2416s-64_145.jpg" },
            ].map((type) => (
              <button
                key={type.name}
                className="flex flex-col items-center p-3 border border-gray-200 rounded-lg hover:border-[#F96302] hover:shadow-md transition-all bg-white group"
              >
                <div className="w-16 h-16 mb-2 flex items-center justify-center overflow-hidden">
                  <img 
                    src={type.image}
                    alt={type.name}
                    className="max-w-full max-h-full object-contain group-hover:scale-110 transition-transform"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                      target.parentElement!.innerHTML = `<svg class="w-10 h-10 text-gray-400" viewBox="0 0 24 24" fill="currentColor"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5v-3h14v3zm0-5H5V5h14v9z"/></svg>`;
                    }}
                  />
                </div>
                <span className="text-[12px] font-medium text-gray-900 text-center group-hover:text-[#F96302]">{type.name}</span>
                <span className="text-[10px] text-gray-500">({type.count})</span>
              </button>
            ))}
          </div>
        </div>

        {/* Shop by Brand - Carousel style */}
        <div className="px-4 py-5 bg-white border-b border-gray-200 min-[1650px]:px-[calc((100%-1600px)/2+16px)]">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[16px] font-bold text-gray-900">Shop by Brand</h2>
            <div className="flex gap-2">
              <button className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:border-[#F96302] hover:text-[#F96302] transition-colors">
                <ChevronRight className="w-4 h-4 rotate-180" />
              </button>
              <button className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:border-[#F96302] hover:text-[#F96302] transition-colors">
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
            {[
              { name: "Samsung", logo: "https://images.thdstatic.com/catalog/pdfImages/b5/b5e3c8a7-9d1f-4e2c-8b6a-3f5d7c9e1a2b.png" },
              { name: "LG", logo: "https://images.thdstatic.com/catalog/pdfImages/c6/c6f4d9b8-0e2a-5f3d-9c7b-4a6e8d0f2b3c.png" },
              { name: "GE", logo: "https://images.thdstatic.com/catalog/pdfImages/d7/d7a5e0c9-1f3b-6a4e-0d8c-5b7f9e1a3c4d.png" },
              { name: "Whirlpool", logo: "https://images.thdstatic.com/catalog/pdfImages/e8/e8b6f1d0-2a4c-7b5f-1e9d-6c8a0f2b4d5e.png" },
              { name: "KitchenAid", logo: "https://images.thdstatic.com/catalog/pdfImages/f9/f9c7a2e1-3b5d-8c6a-2f0e-7d9b1a3c5e6f.png" },
              { name: "Frigidaire", logo: "https://images.thdstatic.com/catalog/pdfImages/a0/a0d8b3f2-4c6e-9d7b-3a1f-8e0c2b4d6f7a.png" },
              { name: "Maytag", logo: "https://images.thdstatic.com/catalog/pdfImages/b1/b1e9c4a3-5d7f-0e8c-4b2a-9f1d3c5e7a8b.png" },
              { name: "GE Profile", logo: "https://images.thdstatic.com/catalog/pdfImages/c2/c2f0d5b4-6e8a-1f9d-5c3b-0a2e4d6f8b9c.png" },
            ].map((brand) => (
              <button
                key={brand.name}
                className="min-w-[130px] h-[70px] border border-gray-200 rounded-lg flex items-center justify-center hover:border-[#F96302] hover:shadow-md transition-all bg-white px-3"
              >
                <img 
                  src={brand.logo}
                  alt={brand.name}
                  className="max-w-[100px] max-h-[50px] object-contain"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.style.display = 'none';
                    target.parentElement!.innerHTML = `<span class="text-[14px] font-bold text-gray-700">${brand.name}</span>`;
                  }}
                />
              </button>
            ))}
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex px-4 py-6 gap-6 min-[1650px]:px-[calc((100%-1600px)/2+16px)]">
          {/* Filters Sidebar */}
          <aside className="hidden lg:block w-[260px] flex-shrink-0">
            <div className="bg-white rounded-lg border border-gray-200 sticky top-4">
              {/* Sidebar Header */}
              <div className="flex items-center justify-between p-4 border-b border-gray-200">
                <div className="flex items-center gap-2">
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M3 18h6v-2H3v2zM3 6v2h18V6H3zm0 7h12v-2H3v2z"/>
                  </svg>
                  <span className="text-[15px] font-bold text-gray-900">Filters</span>
                </div>
                <button className="text-[13px] text-[#F96302] hover:underline font-medium">Clear All</button>
              </div>

              {/* Applied Filters Preview */}
              <div className="p-4 border-b border-gray-200 bg-gray-50">
                <div className="flex flex-wrap gap-2">
                  <span className="inline-flex items-center gap-1 px-2 py-1 bg-white border border-gray-300 rounded-full text-[12px]">
                    French Door
                    <X size={12} className="cursor-pointer hover:text-[#F96302]" />
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-1 bg-white border border-gray-300 rounded-full text-[12px]">
                    $1000 - $2000
                    <X size={12} className="cursor-pointer hover:text-[#F96302]" />
                  </span>
                </div>
              </div>

              {/* Filter Categories */}
              <div className="max-h-[600px] overflow-y-auto">
                {filterCategories.map((category, idx) => (
                  <div key={category.name} className={`py-3 px-4 ${idx !== 0 ? 'border-t border-gray-200' : ''}`}>
                    <button className="flex items-center justify-between w-full text-left group">
                      <span className="text-[14px] font-semibold text-gray-900 group-hover:text-[#F96302]">{category.name}</span>
                      <ChevronDown size={16} className="text-gray-500 group-hover:text-[#F96302] transition-transform" />
                    </button>
                    <div className="mt-3 space-y-2.5">
                      {category.options.slice(0, 5).map((option) => (
                        <label key={option} className="flex items-center gap-2.5 cursor-pointer group">
                          <input 
                            type="checkbox" 
                            className="w-4 h-4 rounded border-gray-300 text-[#F96302] focus:ring-[#F96302] focus:ring-offset-0" 
                          />
                          <span className="text-[13px] text-gray-700 group-hover:text-[#F96302]">{option}</span>
                          <span className="text-[11px] text-gray-400 ml-auto">(120)</span>
                        </label>
                      ))}
                      {category.options.length > 5 && (
                        <button className="text-[13px] text-[#F96302] hover:underline font-medium flex items-center gap-1 mt-1">
                          <span>+ View More</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </aside>

          {/* Products Grid */}
          <div className="flex-1">
            {/* Sort & View Controls */}
            <div className="flex items-center justify-between mb-4 bg-white p-3 rounded-lg border border-gray-200">
              <div className="flex items-center gap-4">
                <button className="lg:hidden flex items-center gap-2 px-3 py-2 border border-gray-300 rounded text-[13px] font-medium">
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M3 18h6v-2H3v2zM3 6v2h18V6H3zm0 7h12v-2H3v2z"/>
                  </svg>
                  Filters
                </button>
                <span className="text-[13px] text-gray-600 hidden sm:block">{refrigeratorProducts.length * 100}+ Results</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <label className="text-[13px] text-gray-600 hidden sm:block">Sort by:</label>
                  <select className="border border-gray-300 rounded-lg px-3 py-2 text-[13px] focus:outline-none focus:border-[#F96302] bg-white min-w-[140px]">
                    <option>Top Sellers</option>
                    <option>Price: Low to High</option>
                    <option>Price: High to Low</option>
                    <option>Top Rated</option>
                    <option>Most Reviews</option>
                  </select>
                </div>
                <div className="hidden md:flex items-center border border-gray-300 rounded-lg overflow-hidden">
                  <button className="p-2.5 bg-[#F96302] text-white" title="Grid View">
                    <Grid size={16} />
                  </button>
                  <button className="p-2.5 hover:bg-gray-50 text-gray-600" title="List View">
                    <List size={16} />
                  </button>
                </div>
              </div>
            </div>

            {/* Product Grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
              {refrigeratorProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
              {/* Duplicate products to fill grid */}
              {refrigeratorProducts.map((product) => (
                <ProductCard key={`dup-${product.id}`} product={product} />
              ))}
            </div>

            {/* Pagination */}
            <div className="mt-8 flex flex-col items-center gap-4">
              <div className="flex items-center gap-2">
                <button className="w-10 h-10 flex items-center justify-center border border-gray-300 rounded-lg hover:border-[#F96302] text-gray-600">
                  <ChevronRight className="w-5 h-5 rotate-180" />
                </button>
                <button className="w-10 h-10 flex items-center justify-center bg-[#F96302] text-white rounded-lg font-medium">1</button>
                <button className="w-10 h-10 flex items-center justify-center border border-gray-300 rounded-lg hover:border-[#F96302] text-gray-700">2</button>
                <button className="w-10 h-10 flex items-center justify-center border border-gray-300 rounded-lg hover:border-[#F96302] text-gray-700">3</button>
                <span className="px-2 text-gray-500">...</span>
                <button className="w-10 h-10 flex items-center justify-center border border-gray-300 rounded-lg hover:border-[#F96302] text-gray-700">24</button>
                <button className="w-10 h-10 flex items-center justify-center border border-gray-300 rounded-lg hover:border-[#F96302] text-gray-600">
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
              <p className="text-[13px] text-gray-500">Showing 1-24 of 600+ Results</p>
            </div>
          </div>
        </div>
      </main>

      {/* Floating Live Chat Button */}
      <div className="fixed bottom-24 lg:bottom-6 right-6 z-40">
        <button className="flex flex-col items-center gap-1 hover:scale-105 transition-transform">
          <svg width="50" height="50" viewBox="0 0 50 50" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M25 0L46.6506 12.5V37.5L25 50L3.34936 37.5V12.5L25 0Z" fill="#F96302"/>
            <path d="M15 18H35M15 25H30M15 32H25" stroke="white" strokeWidth="2" strokeLinecap="round"/>
          </svg>
          <span className="text-[10px] font-bold text-gray-700">Live Chat</span>
        </button>
      </div>

      {/* Feedback Tab */}
      <div className="fixed right-0 top-[45%] z-50">
        <button className="bg-[#314259] text-white text-[11px] font-medium rounded-l flex flex-col items-center py-3 px-1.5 gap-2 hover:bg-[#263545] transition-colors">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
          </svg>
          <span style={{ writingMode: 'vertical-rl', textOrientation: 'mixed' }}>Feedback</span>
        </button>
      </div>

      {/* Mobile Bottom Nav */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50">
        <div className="flex justify-around mx-3 my-4">
          <MobileNavButton label="Shop All" />
          <MobileNavButton label="Services" />
          <MobileNavButton label="DIY" />
          <MobileNavButton label="Account" />
        </div>
      </div>
    </div>
  );
}

function ProductCard({ product }: { product: typeof refrigeratorProducts[0] }) {
  const savings = product.originalPrice ? product.originalPrice - product.price : 0;
  const savingsPercent = product.originalPrice ? Math.round((savings / product.originalPrice) * 100) : 0;
  
  return (
    <div className="bg-white border border-gray-200 rounded-lg p-3 hover:shadow-lg transition-shadow cursor-pointer group relative">
      {/* Badges */}
      <div className="absolute top-2 left-2 z-10 flex flex-col gap-1">
        {product.badge && (
          <span className={`inline-block px-2 py-0.5 text-[10px] font-bold rounded ${
            product.badge === "Top Rated" ? "bg-[#FFE0B2] text-[#E65100]" :
            product.badge === "Best Seller" ? "bg-[#C8E6C9] text-[#2E7D32]" :
            "bg-[#BBDEFB] text-[#1565C0]"
          }`}>
            {product.badge}
          </span>
        )}
        {savingsPercent > 0 && (
          <span className="inline-block px-2 py-0.5 text-[10px] font-bold rounded bg-[#FFEB3B] text-gray-900">
            Save {savingsPercent}%
          </span>
        )}
      </div>
      
      {/* Wishlist button */}
      <button className="absolute top-2 right-2 w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 opacity-0 group-hover:opacity-100 transition-opacity z-10">
        <svg className="w-5 h-5 text-gray-400 hover:text-[#F96302]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
        </svg>
      </button>
      
      {/* Image */}
      <div className="aspect-square bg-white rounded mb-3 flex items-center justify-center overflow-hidden p-2">
        <img 
          src={product.image}
          alt={product.name}
          className="max-w-full max-h-full object-contain hover:scale-105 transition-transform duration-300"
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.src = `https://images.thdstatic.com/productImages/30bf95a…-french-door-refrigerators-rf27t5201sr-64_600.jpg`;
          }}
        />
      </div>

      {/* Brand */}
      <p className="text-[11px] text-gray-500 uppercase tracking-wide mb-0.5">{product.brand}</p>

      {/* Name */}
      <h3 className="text-[13px] text-gray-900 leading-tight line-clamp-2 mb-2 min-h-[36px] hover:text-[#F96302] transition-colors">
        {product.name}
      </h3>

      {/* Rating */}
      <div className="flex items-center gap-1 mb-2">
        <div className="flex">
          {[...Array(5)].map((_, i) => (
            <svg
              key={i}
              className={`w-3.5 h-3.5 ${i < Math.floor(product.rating) ? "text-[#F96302]" : "text-gray-300"}`}
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
          ))}
        </div>
        <span className="text-[11px] text-[#0066CC] hover:underline">({product.reviews.toLocaleString()})</span>
      </div>

      {/* Price */}
      <div className="mb-1">
        <div className="flex items-baseline gap-1.5">
          <span className="text-[11px] text-gray-600">$</span>
          <span className="text-[22px] font-bold text-gray-900 leading-none">{product.price.toLocaleString()}</span>
        </div>
        {product.originalPrice && (
          <div className="flex items-center gap-2 mt-0.5">
            <span className="text-[12px] text-gray-500 line-through">${product.originalPrice.toLocaleString()}</span>
            <span className="text-[12px] text-[#C41230] font-medium">Save ${savings.toLocaleString()}</span>
          </div>
        )}
      </div>

      {/* Delivery Info */}
      <div className="text-[11px] text-green-700 mb-2 flex items-center gap-1">
        <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
        </svg>
        {product.delivery}
      </div>

      {/* Add to Cart */}
      <button className="w-full py-2 bg-[#F96302] text-white font-bold text-[13px] rounded hover:bg-[#e55a02] transition-colors">
        Add to Cart
      </button>
      
      {/* Compare checkbox */}
      <label className="flex items-center gap-1.5 mt-2 cursor-pointer">
        <input type="checkbox" className="w-3.5 h-3.5 rounded border-gray-300 text-[#F96302] focus:ring-[#F96302]" />
        <span className="text-[11px] text-gray-600">Compare</span>
      </label>
    </div>
  );
}

function NavButton({ label }: { label: string }) {
  const icons: Record<string, React.ReactNode> = {
    "Shop All": (
      <svg className="w-6 h-6 fill-current" viewBox="0 0 24 24">
        <path d="M3.375 6.75C2.75368 6.75 2.25 7.25368 2.25 7.875C2.25 8.49632 2.75368 9 3.375 9H4.875V21.75H18.375V13.966L11.534 7.125H8.625V4.875H12.466L23.6705 16.0795L22.0795 17.6705L20.625 16.216V24H2.625V11.1664C1.12201 10.8253 0 9.48119 0 7.875C0 7.0106 0.32496 6.2221 0.85938 5.625C0.32496 5.0279 0 4.2394 0 3.375C0 1.51104 1.51104 0 3.375 0H19.875C21.739 0 23.25 1.51104 23.25 3.375C23.25 4.2394 22.925 5.02789 22.3906 5.625C22.925 6.2221 23.25 7.0106 23.25 7.875C23.25 9.1224 22.5733 10.2117 21.5669 10.7959L19.771 9H19.875C20.4963 9 21 8.49632 21 7.875C21 7.25368 20.4963 6.75 19.875 6.75H18.375V4.5H19.875C20.4963 4.5 21 3.99632 21 3.375C21 2.75368 20.4963 2.25 19.875 2.25H3.375C2.75368 2.25 2.25 2.75368 2.25 3.375C2.25 3.99632 2.75368 4.5 3.375 4.5H4.875V6.75H3.375Z"/>
      </svg>
    ),
    "Services": (
      <svg className="w-6 h-6 fill-current" viewBox="0 0 24 24">
        <path fillRule="evenodd" clipRule="evenodd" d="M18.5 11C21.5376 11 24 8.53757 24 5.5C24 2.46243 21.5376 0 18.5 0C15.4624 0 13 2.46243 13 5.5C13 8.53757 15.4624 11 18.5 11ZM21.75 5.5C21.75 7.29493 20.2949 8.75 18.5 8.75C16.7051 8.75 15.25 7.29493 15.25 5.5C15.25 3.70507 16.7051 2.25 18.5 2.25C20.2949 2.25 21.75 3.70507 21.75 5.5Z"/>
        <path fillRule="evenodd" clipRule="evenodd" d="M5.50002 24C8.53758 24 11 21.5376 11 18.5C11 15.4625 8.53758 13 5.50002 13C2.46245 13 0 15.4625 0 18.5C0 21.5376 2.46245 24 5.50002 24ZM8.75002 18.5C8.75002 20.295 7.29494 21.75 5.50002 21.75C3.70509 21.75 2.25002 20.295 2.25002 18.5C2.25002 16.7051 3.70509 15.25 5.50002 15.25C7.29494 15.25 8.75002 16.7051 8.75002 18.5Z"/>
        <path fillRule="evenodd" clipRule="evenodd" d="M24 18.5C24 21.5376 21.5376 24 18.5 24C15.4625 24 13 21.5376 13 18.5C13 15.4625 15.4625 13 18.5 13C21.5376 13 24 15.4625 24 18.5ZM18.5 21.75C20.295 21.75 21.75 20.295 21.75 18.5C21.75 16.7051 20.295 15.25 18.5 15.25C16.7051 15.25 15.25 16.7051 15.25 18.5C15.25 20.295 16.7051 21.75 18.5 21.75Z"/>
        <path fillRule="evenodd" clipRule="evenodd" d="M11 5.5C11 8.53757 8.53757 11 5.5 11C2.46243 11 0 8.53757 0 5.5C0 2.46243 2.46243 0 5.5 0C8.53757 0 11 2.46243 11 5.5ZM5.5 8.75C7.29493 8.75 8.75 7.29493 8.75 5.5C8.75 3.70507 7.29493 2.25 5.5 2.25C3.70508 2.25 2.25 3.70507 2.25 5.5C2.25 7.29493 3.70508 8.75 5.5 8.75Z"/>
      </svg>
    ),
    "DIY": (
      <svg className="w-6 h-6 fill-current" viewBox="0 0 24 24">
        <path d="M7.875 0H6.75v1.5H0v9h6.75V12h1.5v12h2.25V12h3v12h2.25V12h1.5V9.75H24V8.625c0-1.808-1.24-3.993-3.787-5.673C17.637 1.252 13.654 0 7.875 0ZM15 9.75H9V2.267c4.833.15 8.011 1.267 9.974 2.563 1.374.906 2.128 1.876 2.491 2.67H15v2.25Zm-8.25-1.5h-4.5v-4.5h4.5v4.5Z"/>
      </svg>
    ),
    "Log In": (
      <svg className="w-6 h-6 fill-current" viewBox="0 0 24 24">
        <path d="M12 0a6 6 0 0 0-6 6v1.5c0 1.825.815 3.46 2.101 4.56A9.752 9.752 0 0 0 2.25 21v3H4.5v-3a7.5 7.5 0 0 1 15 0v3h2.25v-3a9.752 9.752 0 0 0-5.851-8.94A5.987 5.987 0 0 0 18 7.5V6a6 6 0 0 0-6-6Zm0 11.25A3.75 3.75 0 0 1 8.25 7.5V6a3.75 3.75 0 1 1 7.5 0v1.5A3.75 3.75 0 0 1 12 11.25Z"/>
      </svg>
    ),
  };

  return (
    <button className="flex flex-col items-center gap-1 hover:text-[#F96302] transition-colors text-gray-700">
      {icons[label]}
      <span className="text-[15px]">{label}</span>
    </button>
  );
}

function MobileNavButton({ label }: { label: string }) {
  const icons: Record<string, React.ReactNode> = {
    "Shop All": (
      <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
        <path d="M3.375 6.75C2.75368 6.75 2.25 7.25368 2.25 7.875C2.25 8.49632 2.75368 9 3.375 9H4.875V21.75H18.375V13.966L11.534 7.125H8.625V4.875H12.466L23.6705 16.0795L22.0795 17.6705L20.625 16.216V24H2.625V11.1664C1.12201 10.8253 0 9.48119 0 7.875C0 7.0106 0.32496 6.2221 0.85938 5.625C0.32496 5.0279 0 4.2394 0 3.375C0 1.51104 1.51104 0 3.375 0H19.875C21.739 0 23.25 1.51104 23.25 3.375C23.25 4.2394 22.925 5.02789 22.3906 5.625C22.925 6.2221 23.25 7.0106 23.25 7.875C23.25 9.1224 22.5733 10.2117 21.5669 10.7959L19.771 9H19.875C20.4963 9 21 8.49632 21 7.875C21 7.25368 20.4963 6.75 19.875 6.75H18.375V4.5H19.875C20.4963 4.5 21 3.99632 21 3.375C21 2.75368 20.4963 2.25 19.875 2.25H3.375C2.75368 2.25 2.25 2.75368 2.25 3.375C2.25 3.99632 2.75368 4.5 3.375 4.5H4.875V6.75H3.375Z"/>
      </svg>
    ),
    "Services": (
      <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
        <path fillRule="evenodd" clipRule="evenodd" d="M18.5 11C21.5376 11 24 8.53757 24 5.5C24 2.46243 21.5376 0 18.5 0C15.4624 0 13 2.46243 13 5.5C13 8.53757 15.4624 11 18.5 11ZM21.75 5.5C21.75 7.29493 20.2949 8.75 18.5 8.75C16.7051 8.75 15.25 7.29493 15.25 5.5C15.25 3.70507 16.7051 2.25 18.5 2.25C20.2949 2.25 21.75 3.70507 21.75 5.5Z"/>
        <path fillRule="evenodd" clipRule="evenodd" d="M5.50002 24C8.53758 24 11 21.5376 11 18.5C11 15.4625 8.53758 13 5.50002 13C2.46245 13 0 15.4625 0 18.5C0 21.5376 2.46245 24 5.50002 24ZM8.75002 18.5C8.75002 20.295 7.29494 21.75 5.50002 21.75C3.70509 21.75 2.25002 20.295 2.25002 18.5C2.25002 16.7051 3.70509 15.25 5.50002 15.25C7.29494 15.25 8.75002 16.7051 8.75002 18.5Z"/>
        <path fillRule="evenodd" clipRule="evenodd" d="M24 18.5C24 21.5376 21.5376 24 18.5 24C15.4625 24 13 21.5376 13 18.5C13 15.4625 15.4625 13 18.5 13C21.5376 13 24 15.4625 24 18.5ZM18.5 21.75C20.295 21.75 21.75 20.295 21.75 18.5C21.75 16.7051 20.295 15.25 18.5 15.25C16.7051 15.25 15.25 16.7051 15.25 18.5C15.25 20.295 16.7051 21.75 18.5 21.75Z"/>
        <path fillRule="evenodd" clipRule="evenodd" d="M11 5.5C11 8.53757 8.53757 11 5.5 11C2.46243 11 0 8.53757 0 5.5C0 2.46243 2.46243 0 5.5 0C8.53757 0 11 2.46243 11 5.5ZM5.5 8.75C7.29493 8.75 8.75 7.29493 8.75 5.5C8.75 3.70507 7.29493 2.25 5.5 2.25C3.70508 2.25 2.25 3.70507 2.25 5.5C2.25 7.29493 3.70508 8.75 5.5 8.75Z"/>
      </svg>
    ),
    "DIY": (
      <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
        <path d="M7.875 0H6.75v1.5H0v9h6.75V12h1.5v12h2.25V12h3v12h2.25V12h1.5V9.75H24V8.625c0-1.808-1.24-3.993-3.787-5.673C17.637 1.252 13.654 0 7.875 0ZM15 9.75H9V2.267c4.833.15 8.011 1.267 9.974 2.563 1.374.906 2.128 1.876 2.491 2.67H15v2.25Zm-8.25-1.5h-4.5v-4.5h4.5v4.5Z"/>
      </svg>
    ),
    "Account": (
      <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
        <path d="M12 0a6 6 0 0 0-6 6v1.5c0 1.825.815 3.46 2.101 4.56A9.752 9.752 0 0 0 2.25 21v3H4.5v-3a7.5 7.5 0 0 1 15 0v3h2.25v-3a9.752 9.752 0 0 0-5.851-8.94A5.987 5.987 0 0 0 18 7.5V6a6 6 0 0 0-6-6Zm0 11.25A3.75 3.75 0 0 1 8.25 7.5V6a3.75 3.75 0 1 1 7.5 0v1.5A3.75 3.75 0 0 1 12 11.25Z"/>
      </svg>
    ),
  };

  return (
    <button className="flex flex-col items-center gap-1 w-16 text-gray-700 hover:text-[#F96302] transition-colors">
      <div className="flex">
        {icons[label]}
      </div>
      <span className="text-[15px] truncate">{label === "Account" ? "Log In" : label}</span>
    </button>
  );
}
