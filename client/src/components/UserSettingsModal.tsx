import { useState } from "react";
import { X, Plus, Trash2, Info, RefreshCw, Save } from "lucide-react";

// Kevel Audience Segments from API
export const AUDIENCE_SEGMENTS = [
  {
    id: 1716,
    name: "Under 30 Beauty Enthusiasts",
    category: "Behavioral",
    description: "Card Members under 30 years old with frequent purchase activity on beauty products, cosmetics, skincare, and personal care brands",
    reach: { "28d": 950000, "all_time": 1500000 }
  },
  {
    id: 1746,
    name: "Frequent Travelers",
    category: "Behavioral", 
    description: "Regular spending on airlines, hotels, travel booking platforms, and transportation services including rental cars and ride-sharing",
    reach: { "28d": 1200000, "all_time": 2800000 }
  },
  {
    id: 1747,
    name: "Gen Z",
    category: "Demographic",
    description: "Under 25 years old with active purchasing patterns across digital services, social media platforms, gaming, and fast fashion retailers",
    reach: { "28d": 2100000, "all_time": 3500000 }
  },
  {
    id: 1748,
    name: "Fitness & Wellness Enthusiasts",
    category: "Behavioral",
    description: "Consistent spending on gyms, fitness equipment, athletic wear, health supplements, and wellness services including yoga studios and fitness apps",
    reach: { "28d": 1400000, "all_time": 1900000 }
  },
  {
    id: 1749,
    name: "Youth",
    category: "Demographic",
    description: "25 years old and under",
    reach: { "28d": 21000000, "all_time": 35000000 }
  }
] as const;

// User settings interface for Kevel UserDB
export interface UserSettings {
  key: string;
  interests: string[];
  custom: Record<string, string | number | boolean | number[]>;
  optOut: boolean;
  gdprConsent: boolean;
  // Audience segment IDs that user belongs to
  segmentIds: number[];
}

// Default user settings
export const defaultUserSettings: UserSettings = {
  key: "",
  interests: [],
  custom: {},
  optOut: false,
  gdprConsent: true,
  segmentIds: []
};

// Load settings from localStorage
export const loadUserSettings = (): UserSettings => {
  try {
    const saved = localStorage.getItem("kevel_user_settings");
    if (saved) {
      const parsed = JSON.parse(saved);
      return { 
        ...defaultUserSettings, 
        ...parsed,
        segmentIds: parsed.segmentIds || [],
        custom: parsed.custom || {}
      };
    }
  } catch (e) {
    console.error("Failed to load user settings:", e);
  }
  return defaultUserSettings;
};

// Save settings to localStorage
export const saveUserSettings = (settings: UserSettings): void => {
  localStorage.setItem("kevel_user_settings", JSON.stringify(settings));
};

// Format reach number for display
const formatReach = (num: number): string => {
  if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
  if (num >= 1000) return `${(num / 1000).toFixed(0)}K`;
  return num.toString();
};

interface UserSettingsModalProps {
  settings: UserSettings;
  onSave: (settings: UserSettings) => void;
  onClose: () => void;
}

export function UserSettingsModal({ settings, onSave, onClose }: UserSettingsModalProps) {
  const [localSettings, setLocalSettings] = useState<UserSettings>({ ...settings });
  const [newInterest, setNewInterest] = useState("");
  const [newCustomKey, setNewCustomKey] = useState("");
  const [newCustomValue, setNewCustomValue] = useState("");
  const [newCustomType, setNewCustomType] = useState<"string" | "number" | "boolean">("string");
  const [isSyncing, setIsSyncing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [syncStatus, setSyncStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const handleSave = () => {
    onSave(localSettings);
    onClose();
  };

  // Load user profile from Kevel
  const loadFromKevel = async () => {
    if (!localSettings.key) {
      setSyncStatus({ type: 'error', message: 'Digite um User Key primeiro' });
      return;
    }
    
    setIsLoading(true);
    setSyncStatus(null);
    
    try {
      const response = await fetch(`/api/userdb/read?userKey=${encodeURIComponent(localSettings.key)}`);
      if (!response.ok) throw new Error("Failed to load profile");
      
      const data = await response.json();
      
      // Audience segments are returned in data.segments array as IDs
      // e.g. { "segments": [1716, 1747] }
      const segmentIds: number[] = data.segments || [];
      
      // Map Kevel data to our settings format
      setLocalSettings(prev => ({
        ...prev,
        interests: data.interests || [],
        custom: data.custom || {},
        optOut: data.optOut || false,
        gdprConsent: data.consent?.gdpr ?? true,
        segmentIds: segmentIds
      }));
      
      // Build status message with segment names
      const segmentNames = segmentIds
        .map(id => AUDIENCE_SEGMENTS.find(s => s.id === id)?.name)
        .filter(Boolean);
      
      const statusMsg = data.isNew 
        ? 'Novo usuário criado!' 
        : `Perfil carregado! ${segmentNames.length > 0 ? `Segmentos: ${segmentNames.join(', ')}` : ''}`;
      
      setSyncStatus({ type: 'success', message: statusMsg });
    } catch (error) {
      console.error("Load error:", error);
      setSyncStatus({ type: 'error', message: 'Erro ao carregar perfil' });
    } finally {
      setIsLoading(false);
    }
  };

  // Sync settings to Kevel (calls individual endpoints)
  const syncToKevel = async () => {
    if (!localSettings.key) {
      setSyncStatus({ type: 'error', message: 'Digite um User Key primeiro' });
      return;
    }
    
    setIsSyncing(true);
    setSyncStatus(null);
    
    try {
      // Get all known segment IDs so server can remove non-selected ones
      const allKnownSegmentIds = AUDIENCE_SEGMENTS.map(s => s.id);
      
      const payload = {
        userKey: localSettings.key,
        interests: localSettings.interests,
        custom: localSettings.custom,
        optOut: localSettings.optOut,
        segmentIds: localSettings.segmentIds,
        allKnownSegmentIds: allKnownSegmentIds  // Send all known IDs for removal
      };

      const response = await fetch('/api/userdb/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || "Sync failed");
      }
      
      const result = await response.json();
      const failedOps = result.results?.filter((r: { success: boolean }) => !r.success) || [];
      
      if (failedOps.length > 0) {
        setSyncStatus({ type: 'error', message: `${result.message} - ${failedOps.length} falha(s)` });
      } else {
        setSyncStatus({ type: 'success', message: result.message || 'Sincronizado com Kevel!' });
      }
    } catch (error) {
      console.error("Sync error:", error);
      setSyncStatus({ type: 'error', message: error instanceof Error ? error.message : 'Erro ao sincronizar' });
    } finally {
      setIsSyncing(false);
    }
  };

  const addInterest = () => {
    if (newInterest.trim() && !localSettings.interests.includes(newInterest.trim())) {
      setLocalSettings({
        ...localSettings,
        interests: [...localSettings.interests, newInterest.trim()]
      });
      setNewInterest("");
    }
  };

  const removeInterest = (interest: string) => {
    setLocalSettings({
      ...localSettings,
      interests: localSettings.interests.filter(i => i !== interest)
    });
  };

  const addCustomProperty = () => {
    if (newCustomKey.trim()) {
      let value: string | number | boolean = newCustomValue;
      if (newCustomType === "number") {
        value = parseFloat(newCustomValue) || 0;
      } else if (newCustomType === "boolean") {
        value = newCustomValue.toLowerCase() === "true";
      }
      
      setLocalSettings({
        ...localSettings,
        custom: { ...localSettings.custom, [newCustomKey.trim()]: value }
      });
      setNewCustomKey("");
      setNewCustomValue("");
    }
  };

  const removeCustomProperty = (key: string) => {
    const newCustom = { ...localSettings.custom };
    delete newCustom[key];
    setLocalSettings({ ...localSettings, custom: newCustom });
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative bg-white w-full max-w-[430px] rounded-t-3xl max-h-[85vh] overflow-hidden slide-in-from-bottom">
        {/* Header */}
        <div className="bg-[#820AD1] px-5 py-4 flex items-center justify-between sticky top-0 z-10">
          <h2 className="text-white text-lg font-bold">Configurações do Usuário</h2>
          <button 
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center"
          >
            <X size={18} className="text-white" />
          </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto max-h-[calc(85vh-140px)] p-5 space-y-6">
          {/* User Key */}
          <div>
            <label className="block text-sm font-semibold text-gray-800 mb-2">
              Chave do Usuário (User Key)
            </label>
            <input
              type="text"
              value={localSettings.key}
              onChange={(e) => setLocalSettings({ ...localSettings, key: e.target.value })}
              placeholder="ex: abc123"
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#820AD1] focus:ring-2 focus:ring-[#820AD1]/20 outline-none transition-all text-gray-800"
            />
            <p className="text-xs text-gray-500 mt-1">Identificador único do usuário no Kevel</p>
            
            {/* Sync Buttons */}
            <div className="flex gap-2 mt-3">
              <button
                onClick={loadFromKevel}
                disabled={isLoading || !localSettings.key}
                className="flex-1 py-2 px-3 bg-gray-100 text-gray-700 rounded-lg font-medium text-sm hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                <RefreshCw size={16} className={isLoading ? 'animate-spin' : ''} />
                {isLoading ? 'Carregando...' : 'Carregar da Kevel'}
              </button>
              <button
                onClick={syncToKevel}
                disabled={isSyncing || !localSettings.key}
                className="flex-1 py-2 px-3 bg-[#820AD1] text-white rounded-lg font-medium text-sm hover:bg-[#6B08A8] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                <RefreshCw size={16} className={isSyncing ? 'animate-spin' : ''} />
                {isSyncing ? 'Sincronizando...' : 'Sync com Kevel'}
              </button>
            </div>
            
            {/* Sync Status */}
            {syncStatus && (
              <div className={`mt-2 p-2 rounded-lg text-sm ${
                syncStatus.type === 'success' 
                  ? 'bg-green-50 text-green-700 border border-green-200' 
                  : 'bg-red-50 text-red-700 border border-red-200'
              }`}>
                {syncStatus.message}
              </div>
            )}
          </div>

          {/* Interests */}
          <div>
            <label className="block text-sm font-semibold text-gray-800 mb-2">
              Interesses
            </label>
            <div className="flex gap-2 mb-2">
              <input
                type="text"
                value={newInterest}
                onChange={(e) => setNewInterest(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addInterest()}
                placeholder="ex: esportes, tecnologia"
                className="flex-1 px-4 py-3 rounded-xl border border-gray-200 focus:border-[#820AD1] focus:ring-2 focus:ring-[#820AD1]/20 outline-none transition-all text-gray-800"
              />
              <button
                onClick={addInterest}
                className="px-4 py-3 bg-[#820AD1] text-white rounded-xl font-semibold hover:bg-[#6B08A8] transition-colors"
              >
                <Plus size={20} />
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {localSettings.interests.map((interest) => (
                <span
                  key={interest}
                  className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#F3E5F9] text-[#820AD1] rounded-full text-sm font-medium"
                >
                  {interest}
                  <button
                    onClick={() => removeInterest(interest)}
                    className="hover:bg-[#820AD1]/20 rounded-full p-0.5"
                  >
                    <X size={14} />
                  </button>
                </span>
              ))}
            </div>
            <p className="text-xs text-gray-500 mt-1">Categorias de interesse para segmentação</p>
          </div>

          {/* Custom Properties */}
          <div>
            <label className="block text-sm font-semibold text-gray-800 mb-2">
              Propriedades Personalizadas
            </label>
            <div className="space-y-2 mb-3">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newCustomKey}
                  onChange={(e) => setNewCustomKey(e.target.value)}
                  placeholder="Chave"
                  className="flex-1 px-4 py-3 rounded-xl border border-gray-200 focus:border-[#820AD1] focus:ring-2 focus:ring-[#820AD1]/20 outline-none transition-all text-gray-800"
                />
                <select
                  value={newCustomType}
                  onChange={(e) => setNewCustomType(e.target.value as "string" | "number" | "boolean")}
                  className="px-3 py-3 rounded-xl border border-gray-200 focus:border-[#820AD1] focus:ring-2 focus:ring-[#820AD1]/20 outline-none transition-all text-gray-800 bg-white"
                >
                  <option value="string">Texto</option>
                  <option value="number">Número</option>
                  <option value="boolean">Booleano</option>
                </select>
              </div>
              <div className="flex gap-2">
                {newCustomType === "boolean" ? (
                  <select
                    value={newCustomValue}
                    onChange={(e) => setNewCustomValue(e.target.value)}
                    className="flex-1 px-4 py-3 rounded-xl border border-gray-200 focus:border-[#820AD1] focus:ring-2 focus:ring-[#820AD1]/20 outline-none transition-all text-gray-800 bg-white"
                  >
                    <option value="">Selecione...</option>
                    <option value="true">Verdadeiro</option>
                    <option value="false">Falso</option>
                  </select>
                ) : (
                  <input
                    type={newCustomType === "number" ? "number" : "text"}
                    value={newCustomValue}
                    onChange={(e) => setNewCustomValue(e.target.value)}
                    placeholder="Valor"
                    className="flex-1 px-4 py-3 rounded-xl border border-gray-200 focus:border-[#820AD1] focus:ring-2 focus:ring-[#820AD1]/20 outline-none transition-all text-gray-800"
                  />
                )}
                <button
                  onClick={addCustomProperty}
                  className="px-4 py-3 bg-[#820AD1] text-white rounded-xl font-semibold hover:bg-[#6B08A8] transition-colors"
                >
                  <Plus size={20} />
                </button>
              </div>
            </div>
            
            {/* Custom Properties List */}
            {Object.keys(localSettings.custom).length > 0 && (
              <div className="bg-gray-50 rounded-xl p-3 space-y-2">
                {Object.entries(localSettings.custom).map(([key, value]) => (
                  <div
                    key={key}
                    className="flex items-center justify-between bg-white rounded-lg px-3 py-2 border border-gray-100"
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-gray-800">{key}:</span>
                      <span className="text-[#820AD1]">
                        {typeof value === "boolean" ? (value ? "true" : "false") : String(value)}
                      </span>
                      <span className="text-xs text-gray-400">({typeof value})</span>
                    </div>
                    <button
                      onClick={() => removeCustomProperty(key)}
                      className="text-red-500 hover:bg-red-50 rounded-full p-1"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}
            <p className="text-xs text-gray-500 mt-1">Dados demográficos e segmentação customizada</p>
          </div>

          {/* Audience Segments Section */}
          <div>
            <label className="block text-sm font-semibold text-gray-800 mb-2">
              Segmentos de Audiência
            </label>
            <div className="space-y-2">
              {AUDIENCE_SEGMENTS.map((segment) => (
                <SegmentToggle
                  key={segment.id}
                  segmentId={segment.id}
                  name={segment.name}
                  category={segment.category}
                  description={segment.description}
                  reach={segment.reach}
                  enabled={localSettings.segmentIds.includes(segment.id)}
                  onToggle={() => {
                    const isEnabled = localSettings.segmentIds.includes(segment.id);
                    setLocalSettings({
                      ...localSettings,
                      segmentIds: isEnabled
                        ? localSettings.segmentIds.filter(id => id !== segment.id)
                        : [...localSettings.segmentIds, segment.id]
                    });
                  }}
                />
              ))}
            </div>
            <p className="text-xs text-gray-500 mt-2">
              {localSettings.segmentIds.length} segmento(s) selecionado(s)
            </p>
          </div>

          {/* Blocked Advertisers Section */}
          {Array.isArray(localSettings.custom.blockedAdvertisers) && (localSettings.custom.blockedAdvertisers as number[]).length > 0 && (
            <div>
              <label className="block text-sm font-semibold text-gray-800 mb-2">
                Anunciantes Bloqueados
              </label>
              <div className="bg-red-50 border border-red-200 rounded-xl p-3">
                <div className="flex flex-wrap gap-2">
                  {(localSettings.custom.blockedAdvertisers as number[]).map((advertiserId) => (
                    <span 
                      key={advertiserId}
                      className="bg-white border border-red-200 text-red-700 px-3 py-1.5 rounded-lg text-sm flex items-center gap-2"
                    >
                      ID: {advertiserId}
                      <button 
                        onClick={() => setLocalSettings({
                          ...localSettings,
                          custom: {
                            ...localSettings.custom,
                            blockedAdvertisers: (localSettings.custom.blockedAdvertisers as number[]).filter(id => id !== advertiserId)
                          }
                        })}
                        className="text-red-400 hover:text-red-600"
                      >
                        <X size={14} />
                      </button>
                    </span>
                  ))}
                </div>
                <p className="text-xs text-red-600 mt-2">
                  {(localSettings.custom.blockedAdvertisers as number[]).length} anunciante(s) bloqueado(s) - remova para ver anúncios novamente
                </p>
              </div>
            </div>
          )}

          {/* Toggles Section */}
          <div className="space-y-4">
            {/* GDPR Consent */}
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
              <div>
                <p className="font-semibold text-gray-800">Consentimento GDPR</p>
                <p className="text-xs text-gray-500">Consentimento para coleta de dados</p>
              </div>
              <Toggle 
                enabled={localSettings.gdprConsent} 
                onToggle={() => setLocalSettings({ ...localSettings, gdprConsent: !localSettings.gdprConsent })} 
              />
            </div>

            {/* Opt Out */}
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
              <div>
                <p className="font-semibold text-gray-800">Opt-Out</p>
                <p className="text-xs text-gray-500">Desativar coleta de dados do UserDB</p>
              </div>
              <Toggle 
                enabled={localSettings.optOut} 
                onToggle={() => setLocalSettings({ ...localSettings, optOut: !localSettings.optOut })} 
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-white border-t border-gray-100 p-4 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-3 px-4 border border-gray-300 rounded-xl font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={handleSave}
            className="flex-1 py-3 px-4 bg-[#820AD1] text-white rounded-xl font-semibold hover:bg-[#6B08A8] transition-colors flex items-center justify-center gap-2"
          >
            <Save size={18} />
            Salvar
          </button>
        </div>
      </div>
    </div>
  );
}

// Reusable Toggle Switch Component
function Toggle({ enabled, onToggle }: { enabled: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      onClick={onToggle}
      className={`
        relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer 
        rounded-full border-2 border-transparent 
        transition-colors duration-200 ease-in-out
        focus:outline-none focus:ring-2 focus:ring-[#820AD1] focus:ring-offset-2
        ${enabled ? 'bg-[#820AD1]' : 'bg-gray-300'}
      `}
    >
      <span
        className={`
          pointer-events-none inline-block h-5 w-5 
          transform rounded-full bg-white shadow ring-0 
          transition duration-200 ease-in-out
          ${enabled ? 'translate-x-5' : 'translate-x-0'}
        `}
      />
    </button>
  );
}

// Segment Toggle Component with Tooltip
function SegmentToggle({ 
  segmentId,
  name, 
  category,
  description,
  reach,
  enabled, 
  onToggle 
}: { 
  segmentId: number;
  name: string;
  category: string;
  description: string;
  reach: { "28d": number; "all_time": number };
  enabled: boolean; 
  onToggle: () => void;
}) {
  const [showTooltip, setShowTooltip] = useState(false);

  return (
    <div className={`flex items-center justify-between p-3 rounded-xl relative border-2 transition-colors ${
      enabled ? 'bg-[#F3E5F9] border-[#820AD1]' : 'bg-gray-50 border-transparent'
    }`}>
      <div className="flex-1 min-w-0 mr-3">
        <div className="flex items-center gap-2">
          <p className="font-semibold text-gray-800 text-sm">{name}</p>
          <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${
            category === 'Behavioral' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'
          }`}>
            {category}
          </span>
          <div className="relative">
            <button
              type="button"
              onMouseEnter={() => setShowTooltip(true)}
              onMouseLeave={() => setShowTooltip(false)}
              onClick={(e) => { e.stopPropagation(); setShowTooltip(!showTooltip); }}
              className="text-gray-400 hover:text-[#820AD1] transition-colors"
            >
              <Info size={14} />
            </button>
            
            {/* Tooltip */}
            {showTooltip && (
              <div className="absolute left-0 bottom-full mb-2 w-72 p-3 bg-gray-900 text-white text-xs rounded-lg shadow-lg z-50">
                <div className="absolute left-4 top-full w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[6px] border-t-gray-900"></div>
                <p className="mb-2">{description}</p>
                <div className="flex gap-3 text-gray-300 text-[10px]">
                  <span>ID: {segmentId}</span>
                  <span>28d: {formatReach(reach["28d"])}</span>
                  <span>Total: {formatReach(reach["all_time"])}</span>
                </div>
              </div>
            )}
          </div>
        </div>
        <p className="text-xs text-gray-500 mt-0.5 truncate">{formatReach(reach["28d"])} usuários (últimos 28 dias)</p>
      </div>
      <Toggle enabled={enabled} onToggle={onToggle} />
    </div>
  );
}

