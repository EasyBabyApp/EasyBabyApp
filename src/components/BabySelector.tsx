import { useState, useEffect } from 'react';
import { supabase, type Baby } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { Plus, Baby as BabyIcon, CreditCard as Edit2, Trash2 } from 'lucide-react';

interface BabySelectorProps {
  selectedBaby: Baby | null;
  onSelectBaby: (baby: Baby) => void;
}

export default function BabySelector({ selectedBaby, onSelectBaby }: BabySelectorProps) {
  const [babies, setBabies] = useState<Baby[]>([]);
  const [showAddBaby, setShowAddBaby] = useState(false);
  const [newBabyName, setNewBabyName] = useState('');
  const [editingBaby, setEditingBaby] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { getBabyColorByIndex } = useTheme();

  useEffect(() => {
    loadBabies();
  }, [user]);

  const loadBabies = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from('babies')
      .select('*')
      .order('created_at', { ascending: true });

    if (!error && data) {
      setBabies(data);
      if (data.length > 0 && !selectedBaby) {
        onSelectBaby(data[0]);
      } else if (data.length === 0) {
        setShowAddBaby(true);
      }
    }
    setLoading(false);
  };

  const handleAddBaby = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newBabyName.trim()) return;

    const { data, error } = await supabase
      .from('babies')
      .insert([{ identifier: newBabyName.trim(), color_index: babies.length }])
      .select()
      .single();

    if (!error && data) {
      setBabies([...babies, data]);
      onSelectBaby(data);
      setNewBabyName('');
      setShowAddBaby(false);
    }
  };

  const handleRenameBaby = async (babyId: string) => {
    if (!editName.trim()) return;

    const { error } = await supabase
      .from('babies')
      .update({ identifier: editName.trim() })
      .eq('baby_id', babyId);

    if (!error) {
      setBabies(babies.map(b => b.baby_id === babyId ? { ...b, identifier: editName.trim() } : b));
      setEditingBaby(null);
      setEditName('');
    }
  };

  const handleDeleteBaby = async (baby: Baby) => {
    if (!confirm(`Delete ${baby.identifier}? This will also delete all feed entries for this baby. This cannot be undone!`)) return;

    const { error } = await supabase
      .from('babies')
      .delete()
      .eq('baby_id', baby.baby_id);

    if (!error) {
      const updatedBabies = babies.filter(b => b.baby_id !== baby.baby_id);
      setBabies(updatedBabies);
      if (selectedBaby?.baby_id === baby.baby_id && updatedBabies.length > 0) {
        onSelectBaby(updatedBabies[0]);
      } else if (updatedBabies.length === 0) {
        onSelectBaby(null);
        setShowAddBaby(true);
      }
    }
  };

  if (loading) {
    return <div className="text-gray-400">Loading...</div>;
  }

  if (showAddBaby) {
    return (
      <div className="bg-gray-900/40 backdrop-blur-xl rounded-2xl p-6 border border-gray-700/50 shadow-2xl hover:border-gray-600/50 transition-all duration-300">
        <h2 className="text-xl font-semibold text-white mb-4">
          {babies.length === 0 ? 'Welcome! Add your first baby' : 'Add another baby'}
        </h2>
        <form onSubmit={handleAddBaby}>
          <input
            type="text"
            value={newBabyName}
            onChange={(e) => setNewBabyName(e.target.value)}
            placeholder="Baby name or identifier (e.g., Baby 1, Emma)"
            className="w-full px-4 py-3 bg-black/50 backdrop-blur-sm border border-gray-700/50 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20 transition-all duration-300 mb-4"
            autoFocus
          />
          <div className="flex gap-3">
            <button
              type="submit"
              className="flex-1 py-3 bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-semibold rounded-lg hover:shadow-lg hover:shadow-cyan-500/50 transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] transform"
            >
              Add Baby
            </button>
            {babies.length > 0 && (
              <button
                type="button"
                onClick={() => setShowAddBaby(false)}
                className="px-6 py-3 bg-gray-800/50 backdrop-blur-sm text-white font-semibold rounded-lg hover:bg-gray-700/50 transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] transform"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="bg-gray-900/40 backdrop-blur-xl rounded-2xl p-4 border border-gray-700/50 shadow-2xl hover:border-gray-600/50 transition-all duration-300">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-medium text-gray-400">Select Baby</h3>
        <button
          onClick={() => setShowAddBaby(true)}
          className="flex items-center gap-2 px-3 py-1.5 bg-gray-800/50 backdrop-blur-sm text-white text-sm rounded-lg hover:bg-gray-700/50 transition-all duration-300 hover:scale-105 active:scale-95 transform"
        >
          <Plus className="w-4 h-4" />
          Add Baby
        </button>
      </div>
      <div className="space-y-2">
        {babies.map((baby) => {
          const babyColor = getBabyColorByIndex(baby.color_index || 0);
          const isSelected = selectedBaby?.baby_id === baby.baby_id;
          const isEditing = editingBaby === baby.baby_id;

          return (
            <div key={baby.baby_id}>
              {isEditing ? (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="flex-1 px-3 py-2 bg-black/50 backdrop-blur-sm border border-gray-700/50 rounded-lg text-white text-sm focus:outline-none focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20 transition-all duration-300"
                    autoFocus
                    onKeyPress={(e) => e.key === 'Enter' && handleRenameBaby(baby.baby_id)}
                  />
                  <button
                    onClick={() => handleRenameBaby(baby.baby_id)}
                    className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-500 text-white text-sm font-semibold rounded-lg hover:shadow-lg hover:shadow-cyan-500/50 transition-all duration-300 hover:scale-105 active:scale-95 transform"
                  >
                    Save
                  </button>
                  <button
                    onClick={() => setEditingBaby(null)}
                    className="px-4 py-2 bg-gray-800/50 backdrop-blur-sm text-white text-sm font-medium rounded-lg hover:bg-gray-700/50 transition-all duration-300 hover:scale-105 active:scale-95 transform"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onSelectBaby(baby)}
                    style={{
                      backgroundColor: isSelected ? babyColor : undefined,
                      boxShadow: isSelected ? `0 0 20px ${babyColor}40, 0 0 40px ${babyColor}20` : undefined,
                      borderColor: isSelected ? babyColor : undefined,
                    }}
                    className={`flex-1 flex items-center gap-2 px-4 py-3 rounded-xl font-bold transition-all duration-300 border-2 hover:scale-[1.02] active:scale-95 transform ${
                      isSelected
                        ? 'text-white scale-105'
                        : 'bg-gray-800/50 backdrop-blur-sm text-white hover:bg-gray-700/50 border-gray-700/50'
                    }`}
                  >
                    <BabyIcon className="w-4 h-4" style={{ color: isSelected ? 'white' : babyColor }} />
                    {baby.identifier || 'Unnamed'}
                  </button>
                  <button
                    onClick={() => {
                      setEditingBaby(baby.baby_id);
                      setEditName(baby.identifier || '');
                    }}
                    className="p-2 text-gray-400 hover:text-cyan-400 transition-all duration-300 hover:scale-110 active:scale-95 transform"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteBaby(baby)}
                    className="p-2 text-gray-400 hover:text-red-400 transition-all duration-300 hover:scale-110 active:scale-95 transform"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}