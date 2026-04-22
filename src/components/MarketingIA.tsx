import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Send, 
  Facebook, 
  Instagram, 
  Globe, 
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Link2,
  Unlink2
} from 'lucide-react';

const platforms = [
  { id: 'facebook', name: 'Facebook', icon: Facebook, color: 'text-blue-600' },
  { id: 'instagram', name: 'Instagram', icon: Instagram, color: 'text-pink-600' },
  { id: 'tiktok', name: 'TikTok', icon: Globe, color: 'text-black' },
  { id: 'google', name: 'Google Business', icon: Globe, color: 'text-blue-500' },
];

const MarketingIA: React.FC = () => {
  const [content, setContent] = useState('');
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([]);
  const [isPosting, setIsPosting] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [connections, setConnections] = useState<any>({});
  const [isLoadingStatus, setIsLoadingStatus] = useState(true);
  const [manualToken, setManualToken] = useState('');
  const [showTokenInput, setShowTokenInput] = useState<string | null>(null);

  const fetchStatus = async () => {
    try {
      const res = await fetch('/api/social/status');
      const data = await res.json();
      setConnections(data);
    } catch (error) {
      console.error('Error fetching social status:', error);
    } finally {
      setIsLoadingStatus(false);
    }
  };

  useEffect(() => {
    fetchStatus();

    const handleMessage = (event: MessageEvent) => {
      if (event.data === 'social_connected') {
        fetchStatus();
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  const handleConnect = (platform: string) => {
    const width = 600;
    const height = 700;
    const left = window.screenX + (window.outerWidth - width) / 2;
    const top = window.screenY + (window.outerHeight - height) / 2;
    
    window.open(
      `/api/social/connect/${platform}`,
      `Conectar ${platform}`,
      `width=${width},height=${height},left=${left},top=${top}`
    );
  };

  const saveManualToken = async (platform: string) => {
    if (!manualToken) return;
    try {
      const res = await fetch('/api/social/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ platform, token: manualToken })
      });
      if (res.ok) {
        setManualToken('');
        setShowTokenInput(null);
        fetchStatus();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handlePost = async () => {
    if (!content || selectedPlatforms.length === 0) return;
    
    // Check if selected platforms are connected
    const disconnected = selectedPlatforms.filter(p => !connections[p]?.connected);
    if (disconnected.length > 0) {
      setStatus('error');
      setErrorMessage(`Debes conectar primero: ${disconnected.join(', ')}`);
      return;
    }

    setIsPosting(true);
    setStatus('idle');
    
    try {
      const res = await fetch('/api/social/post', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content, platforms: selectedPlatforms })
      });
      
      if (res.ok) {
        setStatus('success');
        setContent('');
        setSelectedPlatforms([]);
      } else {
        const data = await res.json();
        setStatus('error');
        setErrorMessage(data.error || 'Error al publicar');
      }
    } catch (error) {
      setStatus('error');
      setErrorMessage('Error de red al publicar');
    } finally {
      setIsPosting(false);
      setTimeout(() => setStatus('idle'), 5000);
    }
  };

  const togglePlatform = (id: string) => {
    setSelectedPlatforms(prev => 
      prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]
    );
  };

  const generateAIContent = () => {
    const suggestions = [
      "¡Descubre nuestra nueva colección de temporada! 🌟 Calidad y estilo en un solo lugar. #Moda #NuevaColeccion",
      "¿Buscas mejorar tu productividad? 🚀 Nuestros servicios están diseñados para llevarte al siguiente nivel. Contáctanos hoy.",
      "Aprovecha nuestro 20% de descuento este fin de semana. 💸 Solo por tiempo limitado. ¡No te lo pierdas!",
    ];
    setContent(suggestions[Math.floor(Math.random() * suggestions.length)]);
  };

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Marketing IA</h1>
        <p className="text-slate-500">Publica simultáneamente en todas tus redes sociales con ayuda de IA.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <div className="flex justify-between items-center mb-4">
              <label className="block text-sm font-semibold text-slate-700">Contenido de la Publicación</label>
              <button 
                onClick={generateAIContent}
                className="flex items-center gap-2 text-xs font-medium text-blue-600 hover:text-blue-700 transition-colors"
              >
                <Sparkles size={14} />
                Sugerir con IA
              </button>
            </div>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full h-40 p-4 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all resize-none"
              placeholder="Escribe lo que quieres publicar..."
            />
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <label className="block text-sm font-semibold text-slate-700 mb-4">Seleccionar Plataformas para Publicar</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {platforms.map((platform) => {
                const isConnected = connections[platform.id]?.connected;
                return (
                  <button
                    key={platform.id}
                    onClick={() => isConnected && togglePlatform(platform.id)}
                    className={cn(
                      "flex flex-col items-center gap-2 p-4 rounded-lg border transition-all relative",
                      !isConnected ? "opacity-50 cursor-not-allowed bg-slate-50" : 
                      selectedPlatforms.includes(platform.id)
                        ? "border-blue-500 bg-blue-50 ring-1 ring-blue-500"
                        : "border-slate-200 hover:border-slate-300 bg-white"
                    )}
                  >
                    <platform.icon className={cn("w-6 h-6", platform.color)} />
                    <span className="text-xs font-medium text-slate-700">{platform.name}</span>
                    {!isConnected && (
                      <span className="absolute top-1 right-1">
                        <AlertCircle size={12} className="text-amber-500" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            onClick={handlePost}
            disabled={!content || selectedPlatforms.length === 0 || isPosting}
            className="w-full py-4 bg-blue-600 text-white rounded-xl font-bold flex items-center justify-center gap-3 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-blue-200"
          >
            {isPosting ? (
              <Loader2 className="animate-spin" />
            ) : (
              <Send size={20} />
            )}
            {isPosting ? 'Publicando...' : 'Publicar Ahora'}
          </button>

          {status === 'success' && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-3 p-4 bg-green-50 text-green-700 rounded-lg border border-green-200"
            >
              <CheckCircle2 size={20} />
              <p className="text-sm font-medium">¡Publicado con éxito en todas las plataformas seleccionadas!</p>
            </motion.div>
          )}

          {status === 'error' && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-3 p-4 bg-red-50 text-red-700 rounded-lg border border-red-200"
            >
              <AlertCircle size={20} />
              <p className="text-sm font-medium">{errorMessage}</p>
            </motion.div>
          )}
        </div>

        <div className="space-y-6">
          <div className="bg-slate-900 text-white p-6 rounded-xl shadow-xl">
            <h3 className="font-bold mb-4 flex items-center gap-2">
              <Link2 size={18} className="text-blue-400" />
              Gestión de Cuentas
            </h3>
            <div className="space-y-4">
              {platforms.map(p => {
                const isConnected = connections[p.id]?.connected;
                return (
                  <div key={p.id} className="flex flex-col gap-2 p-3 rounded-lg bg-slate-800/50 border border-slate-700">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <p.icon size={16} className={isConnected ? p.color : "text-slate-500"} />
                        <div>
                          <p className="font-medium">{p.name}</p>
                          <p className="text-[10px] text-slate-500">
                            {isConnected ? connections[p.id].accountName : 'No vinculado'}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => handleConnect(p.id)}
                        className={cn(
                          "px-3 py-1 rounded text-[10px] font-bold transition-all",
                          isConnected 
                            ? "bg-slate-700 text-slate-300 hover:bg-slate-600" 
                            : "bg-blue-600 text-white hover:bg-blue-500"
                        )}
                      >
                        {isConnected ? 'RECONECTAR' : 'CONECTAR'}
                      </button>
                    </div>
                    
                    {!isConnected && showTokenInput === p.id && (
                      <div className="mt-2 flex gap-2">
                        <input 
                          type="text" 
                          value={manualToken}
                          onChange={(e) => setManualToken(e.target.value)}
                          placeholder="Pega el Token de Acceso aquí..."
                          className="flex-1 bg-slate-950 border border-slate-700 rounded px-2 py-1 text-xs text-white focus:outline-none focus:border-blue-500"
                        />
                        <button 
                          onClick={() => saveManualToken(p.id)}
                          className="bg-green-600 hover:bg-green-500 text-white px-3 py-1 rounded text-xs font-bold"
                        >
                          Guardar
                        </button>
                      </div>
                    )}
                    
                    {!isConnected && showTokenInput !== p.id && (
                      <button 
                        onClick={() => setShowTokenInput(p.id)}
                        className="mt-1 text-[10px] text-slate-400 hover:text-slate-300 underline w-full text-left"
                      >
                        ¿Ya tienes un token? Ingresar manualmente
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-blue-50 p-6 rounded-xl border border-blue-100">
            <h3 className="font-bold text-blue-900 mb-2 flex items-center gap-2">
              <Sparkles size={18} className="text-blue-600" />
              Tip de IA
            </h3>
            <p className="text-sm text-blue-700 leading-relaxed">
              Las publicaciones con emojis y hashtags relevantes suelen tener un 40% más de interacción. ¡Prueba nuestra sugerencia de IA!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

// Helper function for class names
function cn(...classes: any[]) {
  return classes.filter(Boolean).join(' ');
}

export default MarketingIA;
