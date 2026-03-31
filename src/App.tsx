import React, { useState } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import { 
  LayoutDashboard, 
  Cpu, 
  Plus, 
  Play, 
  CheckCircle2, 
  Clock, 
  AlertCircle,
  Terminal,
  Settings,
  Layers,
  Zap,
  ChevronRight,
  User
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { TaskStatus, Agent, SchematicTask } from './types';

const INITIAL_AGENTS: Agent[] = [
  { id: 'a1', name: 'Drafter-Alpha', specialty: 'Electrical Schematics', status: 'online', avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=Alpha' },
  { id: 'a2', name: 'Mech-Prime', specialty: 'Mechanical Layouts', status: 'online', avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=Prime' },
  { id: 'a3', name: 'Piping-Bot', specialty: 'P&ID Diagrams', status: 'busy', avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=Piping' },
];

export default function App() {
  const [tasks, setTasks] = useState<SchematicTask[]>([]);
  const [agents] = useState<Agent[]>(INITIAL_AGENTS);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [newTask, setNewTask] = useState({ title: '', description: '' });

  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

  const createTask = () => {
    if (!newTask.title) return;
    const task: SchematicTask = {
      id: Math.random().toString(36).substr(2, 9),
      title: newTask.title,
      description: newTask.description,
      status: TaskStatus.QUEUED,
      createdAt: Date.now(),
    };
    setTasks([task, ...tasks]);
    setNewTask({ title: '', description: '' });
    setIsCreating(false);
  };

  const runTask = async (taskId: string) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: TaskStatus.PROCESSING } : t));

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `You are an AutoCAD expert agent. Task: ${task.title}. Description: ${task.description}. 
        Provide a detailed breakdown of steps to complete this schematic in AutoCAD. 
        Also, provide a block of AutoCAD LISP code or script commands that could automate part of this task.
        Format the response as JSON with "steps" (array of strings) and "lisp" (string).`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              steps: { type: Type.ARRAY, items: { type: Type.STRING } },
              lisp: { type: Type.STRING }
            },
            required: ["steps", "lisp"]
          }
        }
      });

      const result = JSON.parse(response.text || '{}');
      
      setTasks(prev => prev.map(t => t.id === taskId ? { 
        ...t, 
        status: TaskStatus.COMPLETED, 
        steps: result.steps, 
        output: result.lisp 
      } : t));
    } catch (error) {
      console.error(error);
      setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: TaskStatus.FAILED } : t));
    }
  };

  const selectedTask = tasks.find(t => t.id === selectedTaskId);

  return (
    <div className="flex h-screen bg-[#0a0a0a] text-zinc-300 font-sans overflow-hidden tech-grid">
      {/* Sidebar */}
      <aside className="w-64 border-r border-zinc-800 bg-[#0f0f0f] flex flex-col">
        <div className="p-6 border-b border-zinc-800 flex items-center gap-3">
          <div className="p-2 bg-emerald-500/10 rounded-lg">
            <Cpu className="w-6 h-6 text-emerald-500" />
          </div>
          <h1 className="font-bold text-lg tracking-tight text-white">CAD_ORCH</h1>
        </div>

        <nav className="flex-1 p-4 space-y-6">
          <div>
            <p className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold mb-4 px-2">Active Agents</p>
            <div className="space-y-2">
              {agents.map(agent => (
                <div key={agent.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-zinc-800/50 transition-colors cursor-pointer group">
                  <div className="relative">
                    <img src={agent.avatar} alt={agent.name} className="w-8 h-8 rounded-md bg-zinc-800" referrerPolicy="no-referrer" />
                    <div className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-[#0f0f0f] ${agent.status === 'online' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-zinc-200 truncate">{agent.name}</p>
                    <p className="text-[10px] text-zinc-500 truncate">{agent.specialty}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <p className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold mb-4 px-2">System</p>
            <div className="space-y-1">
              <button className="w-full flex items-center gap-3 p-2 rounded-lg bg-emerald-500/10 text-emerald-500">
                <LayoutDashboard className="w-4 h-4" />
                <span className="text-sm font-medium">Dashboard</span>
              </button>
              <button className="w-full flex items-center gap-3 p-2 rounded-lg text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/30 transition-all">
                <Layers className="w-4 h-4" />
                <span className="text-sm font-medium">Layers</span>
              </button>
              <button className="w-full flex items-center gap-3 p-2 rounded-lg text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/30 transition-all">
                <Settings className="w-4 h-4" />
                <span className="text-sm font-medium">Config</span>
              </button>
            </div>
          </div>
        </nav>

        <div className="p-4 border-t border-zinc-800">
          <div className="flex items-center gap-3 p-2">
            <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center">
              <User className="w-4 h-4 text-zinc-400" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-zinc-300 truncate">Admin User</p>
              <p className="text-[10px] text-zinc-500 truncate">System Architect</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-16 border-b border-zinc-800 bg-[#0f0f0f]/50 backdrop-blur-md flex items-center justify-between px-8">
          <div className="flex items-center gap-4">
            <h2 className="text-sm font-semibold text-white">Task Queue</h2>
            <div className="h-4 w-[1px] bg-zinc-800" />
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="text-[10px] text-zinc-400 uppercase tracking-wider">System Online</span>
            </div>
          </div>
          <button 
            onClick={() => setIsCreating(true)}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-md text-xs font-bold transition-all shadow-lg shadow-emerald-900/20"
          >
            <Plus className="w-4 h-4" />
            NEW SCHEMATIC TASK
          </button>
        </header>

        <div className="flex-1 flex overflow-hidden">
          {/* Task List */}
          <div className="w-1/2 border-r border-zinc-800 overflow-y-auto p-6 space-y-4">
            {tasks.length === 0 && !isCreating && (
              <div className="h-full flex flex-col items-center justify-center text-center opacity-50">
                <div className="p-4 bg-zinc-900 rounded-full mb-4">
                  <Terminal className="w-8 h-8 text-zinc-600" />
                </div>
                <p className="text-sm">No active tasks in the queue.</p>
                <p className="text-xs mt-1">Initialize a new schematic task to begin.</p>
              </div>
            )}

            {isCreating && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/5 space-y-4"
              >
                <input 
                  autoFocus
                  placeholder="Task Title (e.g., HVAC Control Panel)"
                  className="w-full bg-transparent border-none text-white font-medium placeholder:text-zinc-600 focus:ring-0"
                  value={newTask.title}
                  onChange={e => setNewTask({ ...newTask, title: e.target.value })}
                />
                <textarea 
                  placeholder="Detailed requirements for the AI agent..."
                  className="w-full bg-transparent border-none text-sm text-zinc-400 placeholder:text-zinc-600 focus:ring-0 resize-none h-24"
                  value={newTask.description}
                  onChange={e => setNewTask({ ...newTask, description: e.target.value })}
                />
                <div className="flex justify-end gap-2">
                  <button onClick={() => setIsCreating(false)} className="px-3 py-1 text-xs text-zinc-500 hover:text-zinc-300">Cancel</button>
                  <button onClick={createTask} className="px-4 py-1 bg-emerald-600 text-white rounded text-xs font-bold">Initialize</button>
                </div>
              </motion.div>
            )}

            {tasks.map(task => (
              <div 
                key={task.id}
                onClick={() => setSelectedTaskId(task.id)}
                className={`p-4 rounded-xl border transition-all cursor-pointer group relative overflow-hidden ${
                  selectedTaskId === task.id 
                    ? 'border-emerald-500/50 bg-emerald-500/5' 
                    : 'border-zinc-800 bg-zinc-900/50 hover:border-zinc-700'
                } ${task.status === TaskStatus.PROCESSING ? 'active-task' : ''}`}
              >
                <div className="flex justify-between items-start mb-2">
                  <h3 className={`text-sm font-bold ${selectedTaskId === task.id ? 'text-emerald-400' : 'text-zinc-200'}`}>
                    {task.title}
                  </h3>
                  <StatusBadge status={task.status} />
                </div>
                <p className="text-xs text-zinc-500 line-clamp-2 mb-4">{task.description}</p>
                
                <div className="flex items-center justify-between mt-auto">
                  <div className="flex items-center gap-2 text-[10px] text-zinc-600">
                    <Clock className="w-3 h-3" />
                    {new Date(task.createdAt).toLocaleTimeString()}
                  </div>
                  {task.status === TaskStatus.QUEUED && (
                    <button 
                      onClick={(e) => { e.stopPropagation(); runTask(task.id); }}
                      className="p-1.5 bg-zinc-800 hover:bg-emerald-600 text-zinc-400 hover:text-white rounded-md transition-all"
                    >
                      <Play className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Detail View */}
          <div className="flex-1 bg-[#080808] overflow-y-auto p-8">
            <AnimatePresence mode="wait">
              {selectedTask ? (
                <motion.div 
                  key={selectedTask.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="max-w-3xl mx-auto space-y-8"
                >
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-[10px] text-emerald-500 font-bold tracking-widest uppercase">
                      <Zap className="w-3 h-3" />
                      Task Analysis
                    </div>
                    <h1 className="text-3xl font-bold text-white tracking-tight">{selectedTask.title}</h1>
                    <p className="text-zinc-400 leading-relaxed">{selectedTask.description}</p>
                  </div>

                  {selectedTask.status === TaskStatus.PROCESSING && (
                    <div className="p-12 border border-zinc-800 rounded-2xl flex flex-col items-center justify-center space-y-4 bg-zinc-900/20">
                      <div className="w-12 h-12 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin" />
                      <p className="text-sm font-mono text-emerald-500">AGENT_PROCESSING_SCHEMATIC...</p>
                      <p className="text-xs text-zinc-600">Gemini-3-Flash is analyzing engineering constraints</p>
                    </div>
                  )}

                  {selectedTask.status === TaskStatus.COMPLETED && (
                    <div className="space-y-8">
                      <section className="space-y-4">
                        <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Workflow Steps</h3>
                        <div className="space-y-3">
                          {selectedTask.steps?.map((step, i) => (
                            <div key={i} className="flex gap-4 p-4 rounded-lg bg-zinc-900/50 border border-zinc-800">
                              <span className="text-emerald-500 font-mono text-xs">{String(i + 1).padStart(2, '0')}</span>
                              <p className="text-sm text-zinc-300">{step}</p>
                            </div>
                          ))}
                        </div>
                      </section>

                      <section className="space-y-4">
                        <div className="flex items-center justify-between">
                          <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest">AutoCAD Automation Script</h3>
                          <button 
                            onClick={() => navigator.clipboard.writeText(selectedTask.output || '')}
                            className="text-[10px] text-emerald-500 hover:text-emerald-400 font-bold uppercase"
                          >
                            Copy Script
                          </button>
                        </div>
                        <div className="p-6 rounded-xl bg-black border border-zinc-800 font-mono text-xs text-emerald-400 overflow-x-auto leading-relaxed">
                          <pre>{selectedTask.output}</pre>
                        </div>
                      </section>
                    </div>
                  )}

                  {selectedTask.status === TaskStatus.QUEUED && (
                    <div className="p-12 border border-dashed border-zinc-800 rounded-2xl flex flex-col items-center justify-center text-center space-y-4">
                      <div className="p-4 bg-zinc-900 rounded-full">
                        <Play className="w-8 h-8 text-zinc-600" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-zinc-300">Ready for Execution</p>
                        <p className="text-xs text-zinc-500 mt-1">Click the run button to assign an agent to this task.</p>
                      </div>
                      <button 
                        onClick={() => runTask(selectedTask.id)}
                        className="px-6 py-2 bg-emerald-600 text-white rounded-md text-xs font-bold"
                      >
                        START AGENT
                      </button>
                    </div>
                  )}
                </motion.div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center opacity-20">
                  <LayoutDashboard className="w-16 h-16 mb-4" />
                  <p className="text-xl font-bold">SELECT A TASK</p>
                  <p className="text-sm">Select a schematic from the queue to view details</p>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>
    </div>
  );
}

function StatusBadge({ status }: { status: TaskStatus }) {
  const configs = {
    [TaskStatus.IDLE]: { icon: Clock, color: 'text-zinc-500', bg: 'bg-zinc-500/10', label: 'Idle' },
    [TaskStatus.QUEUED]: { icon: Clock, color: 'text-blue-500', bg: 'bg-blue-500/10', label: 'Queued' },
    [TaskStatus.PROCESSING]: { icon: Zap, color: 'text-amber-500', bg: 'bg-amber-500/10', label: 'Processing' },
    [TaskStatus.COMPLETED]: { icon: CheckCircle2, color: 'text-emerald-500', bg: 'bg-emerald-500/10', label: 'Completed' },
    [TaskStatus.FAILED]: { icon: AlertCircle, color: 'text-red-500', bg: 'bg-red-500/10', label: 'Failed' },
  };

  const config = configs[status];
  const Icon = config.icon;

  return (
    <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded-full ${config.bg} ${config.color}`}>
      <Icon className="w-3 h-3" />
      <span className="text-[10px] font-bold uppercase tracking-wider">{config.label}</span>
    </div>
  );
}
