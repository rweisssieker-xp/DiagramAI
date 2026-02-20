import { useState, useCallback, useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { jsPDF } from "jspdf";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  ArrowLeft,
  Plus,
  Trash2,
  Edit2,
  Sparkles,
  FileDown,
  Loader2,
  Check,
  X,
  ChevronRight,
  AlertTriangle,
  CheckCircle2,
  MinusCircle,
  ArrowRightLeft,
  Settings2,
  Save,
  FileText,
  Copy,
  BarChart3,
  Brain,
  Shield,
  ListChecks,
  PresentationIcon,
  Upload,
  Zap,
} from "lucide-react";
import type { AufgabenkritikProject, AufgabenkritikTask } from "@shared/schema";

const STEPS = [
  {
    key: "bestandsaufnahme",
    label: "1. Bestandsaufnahme",
    shortLabel: "Bestand",
    description: "Bestehenden Aufgabenkatalog erfassen",
    question: "Welche Aufgaben werden aktuell wahrgenommen?",
  },
  {
    key: "notwendigkeit",
    label: "2. Notwendigkeit",
    shortLabel: "Notwendig?",
    description: "Ist die Durchführung der Aufgabe weiterhin notwendig?",
    question: "Benötigt der Bereich die gegenwärtige Form der Leistung, um seine Ziele zu erreichen? (Aufwand vs. Nutzen)",
  },
  {
    key: "leistungsumfang",
    label: "3. Leistungsumfang",
    shortLabel: "Umfang",
    description: "Wird die Leistung in ihrer Art richtig erbracht?",
    question: "Ist der Leistungsumfang weiterhin notwendig? (Überprüfung auf rationelle Leistungserstellung)",
  },
  {
    key: "funktionszuordnung",
    label: "4. Funktionszuordnung",
    shortLabel: "Zuordnung",
    description: "Leistungserbringung weiterhin in aktueller Funktion?",
    question: "Könnten andere Einheiten die Leistung kostengünstiger oder besser erledigen? Können Synergieeffekte genutzt werden?",
  },
];

const RESULT_OPTIONS = [
  { value: "keep", label: "Behalten", icon: CheckCircle2, color: "text-green-500" },
  { value: "remove", label: "Streichen", icon: MinusCircle, color: "text-red-500" },
  { value: "reduce", label: "Reduzieren", icon: Settings2, color: "text-amber-500" },
  { value: "relocate", label: "Verlagern", icon: ArrowRightLeft, color: "text-blue-500" },
  { value: "optimize", label: "Optimieren", icon: Sparkles, color: "text-purple-500" },
];

type AiPanelType = "optimize" | "extract" | "duplicates" | "benchmark" | "autoEval" | "impact" | "actionPlan" | "summary" | null;

export default function AufgabenkritikDetail() {
  const params = useParams<{ id: string }>();
  const projectId = params.id ? parseInt(params.id) : undefined;
  const [, navigate] = useLocation();
  const { toast } = useToast();

  const [activeStep, setActiveStep] = useState(0);
  const [showAddTask, setShowAddTask] = useState(false);
  const [editingTask, setEditingTask] = useState<AufgabenkritikTask | null>(null);
  const [taskForm, setTaskForm] = useState({ title: "", description: "", effort: "", benefit: "", responsible: "" });
  const [projectTitle, setProjectTitle] = useState("");
  const [projectDept, setProjectDept] = useState("");
  const [projectDesc, setProjectDesc] = useState("");
  const [titleEdited, setTitleEdited] = useState(false);

  const [aiPanel, setAiPanel] = useState<AiPanelType>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiData, setAiData] = useState<any>(null);
  const [extractText, setExtractText] = useState("");
  const [showExtractDialog, setShowExtractDialog] = useState(false);

  const { data: project, isLoading: projectLoading } = useQuery<AufgabenkritikProject>({
    queryKey: [`/api/aufgabenkritik/${projectId}`],
    enabled: !!projectId,
  });

  const { data: tasks = [], isLoading: tasksLoading } = useQuery<AufgabenkritikTask[]>({
    queryKey: [`/api/aufgabenkritik/${projectId}/tasks`],
    enabled: !!projectId,
  });

  useEffect(() => {
    if (project && !titleEdited) {
      setProjectTitle(project.title);
      setProjectDept(project.department || "");
      setProjectDesc(project.description || "");
    }
  }, [project, titleEdited]);

  const updateProjectMutation = useMutation({
    mutationFn: async (data: Partial<AufgabenkritikProject>) => {
      const res = await apiRequest("PATCH", `/api/aufgabenkritik/${projectId}`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/aufgabenkritik/${projectId}`] });
      setTitleEdited(false);
    },
  });

  const createTaskMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", `/api/aufgabenkritik/${projectId}/tasks`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/aufgabenkritik/${projectId}/tasks`] });
      setShowAddTask(false);
      setTaskForm({ title: "", description: "", effort: "", benefit: "", responsible: "" });
    },
  });

  const updateTaskMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: any }) => {
      const res = await apiRequest("PATCH", `/api/aufgabenkritik/tasks/${id}`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/aufgabenkritik/${projectId}/tasks`] });
      setEditingTask(null);
    },
  });

  const deleteTaskMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/aufgabenkritik/tasks/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/aufgabenkritik/${projectId}/tasks`] });
    },
  });

  const handleSaveProject = useCallback(() => {
    updateProjectMutation.mutate({
      title: projectTitle,
      department: projectDept,
      description: projectDesc,
      status: STEPS[activeStep].key,
    });
    toast({ title: "Gespeichert" });
  }, [projectTitle, projectDept, projectDesc, activeStep, updateProjectMutation, toast]);

  const handleAddTask = useCallback(() => {
    if (!taskForm.title.trim()) return;
    createTaskMutation.mutate(taskForm);
  }, [taskForm, createTaskMutation]);

  const runAiFeature = useCallback(async (feature: AiPanelType, body: any = {}) => {
    setAiLoading(true);
    setAiPanel(feature);
    setAiData(null);
    try {
      const endpointMap: Record<string, string> = {
        optimize: "ai-optimize",
        extract: "ai-extract-tasks",
        duplicates: "ai-duplicates",
        benchmark: "ai-benchmark",
        autoEval: "ai-auto-evaluate",
        impact: "ai-impact",
        actionPlan: "ai-action-plan",
        summary: "ai-summary",
      };
      const res = await apiRequest("POST", `/api/aufgabenkritik/${projectId}/${endpointMap[feature!]}`, body);
      const result = await res.json();
      setAiData(result);
    } catch {
      toast({ title: "AI-Analyse fehlgeschlagen", variant: "destructive" });
      setAiPanel(null);
    } finally {
      setAiLoading(false);
    }
  }, [projectId, toast]);

  const handleExtractSubmit = useCallback(async () => {
    if (!extractText.trim()) return;
    setShowExtractDialog(false);
    await runAiFeature("extract", { text: extractText });
  }, [extractText, runAiFeature]);

  const handleImportExtractedTasks = useCallback(async (extractedTasks: any[]) => {
    for (const t of extractedTasks) {
      await createTaskMutation.mutateAsync({
        title: t.title || "Unbenannt",
        description: t.description || "",
        effort: t.effort || "",
        benefit: t.benefit || "",
        responsible: t.responsible || "",
      });
    }
    toast({ title: `${extractedTasks.length} Aufgaben importiert` });
    setAiPanel(null);
    setExtractText("");
  }, [createTaskMutation, toast]);

  const handleApplyAutoEval = useCallback(async (evaluations: any[]) => {
    for (const ev of evaluations) {
      const task = tasks.find(t => t.id === ev.taskId);
      if (task) {
        await updateTaskMutation.mutateAsync({
          id: task.id,
          data: {
            stepNecessary: ev.stepNecessary,
            stepNecessaryNotes: ev.stepNecessaryNotes,
            stepScope: ev.stepScope,
            stepScopeNotes: ev.stepScopeNotes,
            stepFunction: ev.stepFunction,
            stepFunctionNotes: ev.stepFunctionNotes,
            result: ev.result,
          },
        });
      }
    }
    queryClient.invalidateQueries({ queryKey: [`/api/aufgabenkritik/${projectId}/tasks`] });
    toast({ title: "AI-Bewertungen übernommen" });
    setAiPanel(null);
  }, [tasks, updateTaskMutation, projectId, toast]);

  const handleExportPDF = useCallback(() => {
    if (!project || !tasks) return;
    const pdf = new jsPDF({ orientation: "portrait", unit: "pt", format: "a4" });
    let y = 40;

    pdf.setFontSize(18);
    pdf.setFont("helvetica", "bold");
    pdf.text("Aufgabenkritik - Ergebnisbericht", 40, y);
    y += 30;

    pdf.setFontSize(12);
    pdf.setFont("helvetica", "normal");
    pdf.text(`Funktion: ${project.title}`, 40, y); y += 18;
    pdf.text(`Abteilung: ${project.department || "-"}`, 40, y); y += 18;
    pdf.text(`Datum: ${new Date().toLocaleDateString("de-DE")}`, 40, y); y += 30;

    pdf.setFontSize(14);
    pdf.setFont("helvetica", "bold");
    pdf.text("Aufgabenkatalog", 40, y); y += 22;

    const resultLabels: Record<string, string> = {
      keep: "Behalten", remove: "Streichen", reduce: "Reduzieren",
      relocate: "Verlagern", optimize: "Optimieren",
    };

    tasks.forEach((task, i) => {
      if (y > 750) { pdf.addPage(); y = 40; }
      pdf.setFontSize(11);
      pdf.setFont("helvetica", "bold");
      pdf.text(`${i + 1}. ${task.title}`, 40, y); y += 16;
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(9);
      if (task.description) { pdf.text(`Beschreibung: ${task.description}`, 55, y); y += 13; }
      if (task.responsible) { pdf.text(`Verantwortlich: ${task.responsible}`, 55, y); y += 13; }
      if (task.effort) { pdf.text(`Aufwand: ${task.effort}`, 55, y); y += 13; }
      if (task.benefit) { pdf.text(`Nutzen: ${task.benefit}`, 55, y); y += 13; }
      pdf.text(`Ergebnis: ${resultLabels[task.result] || task.result}`, 55, y); y += 13;
      if (task.stepNecessaryNotes) { pdf.text(`Notwendigkeit: ${task.stepNecessaryNotes}`, 55, y); y += 13; }
      if (task.stepScopeNotes) { pdf.text(`Leistungsumfang: ${task.stepScopeNotes}`, 55, y); y += 13; }
      if (task.stepFunctionNotes) { pdf.text(`Funktionszuordnung: ${task.stepFunctionNotes}`, 55, y); y += 13; }
      y += 8;
    });

    const kept = tasks.filter(t => t.result === "keep").length;
    const removed = tasks.filter(t => t.result === "remove").length;
    const reduced = tasks.filter(t => t.result === "reduce").length;
    const relocated = tasks.filter(t => t.result === "relocate").length;
    const optimized = tasks.filter(t => t.result === "optimize").length;

    if (y > 700) { pdf.addPage(); y = 40; }
    y += 10;
    pdf.setFontSize(14);
    pdf.setFont("helvetica", "bold");
    pdf.text("Zusammenfassung", 40, y); y += 22;
    pdf.setFontSize(10);
    pdf.setFont("helvetica", "normal");
    pdf.text(`Gesamt: ${tasks.length} Aufgaben`, 40, y); y += 15;
    pdf.text(`Behalten: ${kept} | Streichen: ${removed} | Reduzieren: ${reduced} | Verlagern: ${relocated} | Optimieren: ${optimized}`, 40, y);

    pdf.save(`Aufgabenkritik_${project.title.replace(/\s+/g, "_")}.pdf`);
    toast({ title: "PDF exportiert!" });
  }, [project, tasks, toast]);

  if (projectLoading || tasksLoading) {
    return (
      <div className="flex items-center justify-center h-full bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="flex items-center justify-center h-full bg-background">
        <p className="text-muted-foreground">Analyse nicht gefunden</p>
      </div>
    );
  }

  const currentStep = STEPS[activeStep];
  const stepFieldMap: Record<number, { field: string; notesField: string }> = {
    1: { field: "stepNecessary", notesField: "stepNecessaryNotes" },
    2: { field: "stepScope", notesField: "stepScopeNotes" },
    3: { field: "stepFunction", notesField: "stepFunctionNotes" },
  };

  const aiPanelTitles: Record<string, string> = {
    optimize: "AI-Optimierungsvorschläge",
    extract: "AI-Aufgabenerkennung",
    duplicates: "Duplikat- & Überlappungsanalyse",
    benchmark: "Benchmarking & Best Practices",
    autoEval: "Automatische Bewertung",
    impact: "Impact-Analyse & Risiken",
    actionPlan: "Maßnahmenplan",
    summary: "Executive Summary",
  };

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="flex items-center gap-2 p-3 border-b border-border bg-background/95 backdrop-blur-md shrink-0 flex-wrap">
        <Button variant="ghost" size="icon" onClick={() => navigate("/aufgabenkritik")} data-testid="button-back-to-list">
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <Input
          value={projectTitle}
          onChange={(e) => { setProjectTitle(e.target.value); setTitleEdited(true); }}
          className="w-52 text-sm font-medium bg-card/95"
          data-testid="input-project-title"
        />
        <Input
          value={projectDept}
          onChange={(e) => { setProjectDept(e.target.value); setTitleEdited(true); }}
          placeholder="Abteilung"
          className="w-32 text-xs bg-card/95"
          data-testid="input-project-department"
        />
        <Button size="sm" variant="outline" onClick={handleSaveProject} className="gap-1" data-testid="button-save-project">
          <Save className="w-3.5 h-3.5" />
          Speichern
        </Button>
        <div className="flex-1" />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button size="sm" variant="default" className="gap-1" data-testid="button-ai-menu" disabled={aiLoading}>
              {aiLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Brain className="w-3.5 h-3.5" />}
              AI-Funktionen
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-64">
            <DropdownMenuItem onClick={() => { setShowExtractDialog(true); }} data-testid="menu-ai-extract">
              <Upload className="w-4 h-4 mr-2" />
              Aufgaben aus Text erkennen
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => runAiFeature("duplicates")} disabled={tasks.length < 2} data-testid="menu-ai-duplicates">
              <Copy className="w-4 h-4 mr-2" />
              Duplikate erkennen
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => runAiFeature("benchmark")} data-testid="menu-ai-benchmark">
              <BarChart3 className="w-4 h-4 mr-2" />
              Benchmarking & Best Practices
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => runAiFeature("autoEval")} disabled={tasks.length === 0} data-testid="menu-ai-auto-eval">
              <Zap className="w-4 h-4 mr-2" />
              Alle Aufgaben auto-bewerten
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => runAiFeature("optimize")} disabled={tasks.length === 0} data-testid="menu-ai-optimize">
              <Sparkles className="w-4 h-4 mr-2" />
              Optimierungsvorschläge
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => runAiFeature("impact")} disabled={tasks.length === 0} data-testid="menu-ai-impact">
              <Shield className="w-4 h-4 mr-2" />
              Impact- & Risikoanalyse
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => runAiFeature("actionPlan")} disabled={tasks.length === 0} data-testid="menu-ai-action-plan">
              <ListChecks className="w-4 h-4 mr-2" />
              Maßnahmenplan erstellen
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => runAiFeature("summary")} disabled={tasks.length === 0} data-testid="menu-ai-summary">
              <PresentationIcon className="w-4 h-4 mr-2" />
              Management Summary
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Button size="sm" variant="outline" onClick={handleExportPDF} disabled={tasks.length === 0} className="gap-1" data-testid="button-export-pdf">
          <FileDown className="w-3.5 h-3.5" />
          PDF
        </Button>
      </div>

      <div className="flex items-center gap-1 px-4 py-2 border-b border-border bg-muted/30 overflow-x-auto shrink-0">
        {STEPS.map((step, i) => (
          <button
            key={step.key}
            onClick={() => setActiveStep(i)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
              i === activeStep
                ? "bg-primary text-primary-foreground"
                : i < activeStep
                ? "bg-green-500/10 text-green-600 dark:text-green-400"
                : "bg-muted text-muted-foreground hover:bg-muted/80"
            }`}
            data-testid={`button-step-${step.key}`}
          >
            {i < activeStep ? <Check className="w-3 h-3" /> : <span className="w-4 text-center">{i + 1}</span>}
            {step.shortLabel}
            {i < STEPS.length - 1 && <ChevronRight className="w-3 h-3 ml-1 text-muted-foreground/50" />}
          </button>
        ))}
      </div>

      <div className="flex flex-1 overflow-hidden">
        <div className={`flex-1 overflow-auto p-4 ${aiPanel ? "border-r border-border" : ""}`}>
          <div className="max-w-4xl mx-auto">
            <div className="mb-4 p-3 rounded-lg bg-primary/5 border border-primary/10">
              <h2 className="text-sm font-semibold text-foreground mb-1">{currentStep.label}</h2>
              <p className="text-xs text-muted-foreground">{currentStep.description}</p>
              {activeStep > 0 && (
                <div className="mt-2 flex items-center gap-1.5 text-xs text-amber-600 dark:text-amber-400">
                  <AlertTriangle className="w-3 h-3" />
                  <span>Leitfrage: {currentStep.question}</span>
                </div>
              )}
            </div>

            {projectDesc !== undefined && activeStep === 0 && (
              <div className="mb-4">
                <Label className="text-xs mb-1 block">Beschreibung der Funktion</Label>
                <Textarea
                  value={projectDesc}
                  onChange={(e) => { setProjectDesc(e.target.value); setTitleEdited(true); }}
                  placeholder="Beschreiben Sie die Funktion/den Untersuchungsbereich..."
                  className="text-xs min-h-[60px]"
                  data-testid="input-project-description"
                />
              </div>
            )}

            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold">
                Aufgaben ({tasks.length})
              </h3>
              {activeStep === 0 && (
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => setShowExtractDialog(true)} className="gap-1" data-testid="button-import-tasks">
                    <Upload className="w-3.5 h-3.5" />
                    AI Import
                  </Button>
                  <Button size="sm" onClick={() => setShowAddTask(true)} className="gap-1" data-testid="button-add-task">
                    <Plus className="w-3.5 h-3.5" />
                    Aufgabe hinzufügen
                  </Button>
                </div>
              )}
            </div>

            <div className="space-y-2">
              {tasks.length === 0 ? (
                <div className="text-center py-12 bg-muted/30 rounded-lg">
                  <p className="text-sm text-muted-foreground mb-3">Noch keine Aufgaben erfasst</p>
                  <div className="flex gap-2 justify-center">
                    {activeStep === 0 && (
                      <>
                        <Button size="sm" variant="outline" onClick={() => setShowExtractDialog(true)} className="gap-1" data-testid="button-import-first-tasks">
                          <Upload className="w-3.5 h-3.5" />
                          Aus Text importieren
                        </Button>
                        <Button size="sm" onClick={() => setShowAddTask(true)} className="gap-1" data-testid="button-add-first-task">
                          <Plus className="w-3.5 h-3.5" />
                          Manuell hinzufügen
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              ) : (
                tasks.map((task) => {
                  const resultOption = RESULT_OPTIONS.find(r => r.value === task.result) || RESULT_OPTIONS[0];
                  const ResultIcon = resultOption.icon;
                  const stepInfo = stepFieldMap[activeStep];
                  const currentValue = stepInfo ? (task as any)[stepInfo.field] : undefined;
                  const currentNotes = stepInfo ? (task as any)[stepInfo.notesField] : undefined;

                  return (
                    <Card key={task.id} className="p-3" data-testid={`card-task-${task.id}`}>
                      <div className="flex items-start gap-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-sm font-medium">{task.title}</span>
                            <Badge variant="secondary" className={`text-[9px] ${resultOption.color}`}>
                              <ResultIcon className="w-2.5 h-2.5 mr-0.5" />
                              {resultOption.label}
                            </Badge>
                          </div>
                          {task.description && (
                            <p className="text-xs text-muted-foreground mb-1">{task.description}</p>
                          )}
                          <div className="flex gap-3 text-[10px] text-muted-foreground">
                            {task.responsible && <span>Verantw.: {task.responsible}</span>}
                            {task.effort && <span>Aufwand: {task.effort}</span>}
                            {task.benefit && <span>Nutzen: {task.benefit}</span>}
                          </div>

                          {activeStep > 0 && stepInfo && (
                            <div className="mt-2 pt-2 border-t border-border/50 space-y-2">
                              <div className="flex items-center gap-2">
                                <Label className="text-[10px] w-20 shrink-0">Bewertung:</Label>
                                <Select
                                  value={currentValue || ""}
                                  onValueChange={(val) => {
                                    updateTaskMutation.mutate({
                                      id: task.id,
                                      data: { [stepInfo.field]: val },
                                    });
                                  }}
                                >
                                  <SelectTrigger className="h-7 text-xs w-40" data-testid={`select-step-${task.id}`}>
                                    <SelectValue placeholder="Bewerten..." />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="ja">Ja</SelectItem>
                                    <SelectItem value="teilweise">Teilweise</SelectItem>
                                    <SelectItem value="nein">Nein</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                              <div className="flex items-start gap-2">
                                <Label className="text-[10px] w-20 shrink-0 pt-1">Anmerkung:</Label>
                                <Textarea
                                  value={currentNotes || ""}
                                  onChange={(e) => {
                                    updateTaskMutation.mutate({
                                      id: task.id,
                                      data: { [stepInfo.notesField]: e.target.value },
                                    });
                                  }}
                                  placeholder="Begründung / Anmerkung..."
                                  className="text-xs min-h-[40px] flex-1"
                                  data-testid={`input-notes-${task.id}`}
                                />
                              </div>
                            </div>
                          )}

                          {activeStep === 3 && (
                            <div className="mt-2 pt-2 border-t border-border/50">
                              <div className="flex items-center gap-2">
                                <Label className="text-[10px] w-20 shrink-0">Ergebnis:</Label>
                                <Select
                                  value={task.result}
                                  onValueChange={(val) => {
                                    updateTaskMutation.mutate({
                                      id: task.id,
                                      data: { result: val },
                                    });
                                  }}
                                >
                                  <SelectTrigger className="h-7 text-xs w-40" data-testid={`select-result-${task.id}`}>
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {RESULT_OPTIONS.map((opt) => (
                                      <SelectItem key={opt.value} value={opt.value}>
                                        {opt.label}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </div>
                            </div>
                          )}
                        </div>

                        <div className="flex gap-1 shrink-0">
                          <Button
                            size="icon"
                            variant="ghost"
                            className="w-7 h-7"
                            onClick={() => {
                              setEditingTask(task);
                              setTaskForm({
                                title: task.title,
                                description: task.description || "",
                                effort: task.effort || "",
                                benefit: task.benefit || "",
                                responsible: task.responsible || "",
                              });
                            }}
                            data-testid={`button-edit-task-${task.id}`}
                          >
                            <Edit2 className="w-3 h-3" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="w-7 h-7"
                            onClick={() => {
                              if (confirm("Aufgabe löschen?")) deleteTaskMutation.mutate(task.id);
                            }}
                            data-testid={`button-delete-task-${task.id}`}
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                    </Card>
                  );
                })
              )}
            </div>

            {activeStep < STEPS.length - 1 && (
              <div className="flex justify-end mt-6">
                <Button onClick={() => setActiveStep(activeStep + 1)} className="gap-1" data-testid="button-next-step">
                  Weiter zu {STEPS[activeStep + 1].shortLabel}
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            )}
          </div>
        </div>

        {aiPanel && (
          <div className="w-[420px] shrink-0 flex flex-col bg-background border-l border-border" data-testid="ai-results-panel">
            <div className="flex items-center gap-2 p-3 border-b border-border bg-muted/30">
              <Sparkles className="w-4 h-4 text-primary" />
              <h3 className="text-sm font-semibold flex-1">{aiPanelTitles[aiPanel]}</h3>
              <Button size="icon" variant="ghost" className="w-7 h-7" onClick={() => setAiPanel(null)} data-testid="button-close-ai-panel">
                <X className="w-4 h-4" />
              </Button>
            </div>
            <ScrollArea className="flex-1 p-3">
              {aiLoading ? (
                <div className="flex flex-col items-center justify-center py-12 gap-3">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                  <p className="text-xs text-muted-foreground">AI analysiert...</p>
                </div>
              ) : aiData ? (
                <div className="space-y-3">
                  {aiPanel === "extract" && <ExtractResultPanel data={aiData} onImport={handleImportExtractedTasks} />}
                  {aiPanel === "duplicates" && <DuplicatesResultPanel data={aiData} />}
                  {aiPanel === "benchmark" && <BenchmarkResultPanel data={aiData} />}
                  {aiPanel === "autoEval" && <AutoEvalResultPanel data={aiData} onApply={handleApplyAutoEval} />}
                  {aiPanel === "optimize" && <OptimizeResultPanel data={aiData} tasks={tasks} updateTask={updateTaskMutation} />}
                  {aiPanel === "impact" && <ImpactResultPanel data={aiData} />}
                  {aiPanel === "actionPlan" && <ActionPlanResultPanel data={aiData} />}
                  {aiPanel === "summary" && <SummaryResultPanel data={aiData} />}
                </div>
              ) : null}
            </ScrollArea>
          </div>
        )}
      </div>

      <Dialog open={showAddTask} onOpenChange={setShowAddTask}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Aufgabe hinzufügen</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label className="text-xs">Aufgabenbezeichnung *</Label>
              <Input value={taskForm.title} onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })} placeholder="z.B. Monatliche Berichterstattung" data-testid="input-task-title" />
            </div>
            <div>
              <Label className="text-xs">Beschreibung</Label>
              <Textarea value={taskForm.description} onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })} placeholder="Was umfasst diese Aufgabe?" data-testid="input-task-description" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs">Aufwand</Label>
                <Input value={taskForm.effort} onChange={(e) => setTaskForm({ ...taskForm, effort: e.target.value })} placeholder="z.B. 8h/Woche" data-testid="input-task-effort" />
              </div>
              <div>
                <Label className="text-xs">Nutzen</Label>
                <Input value={taskForm.benefit} onChange={(e) => setTaskForm({ ...taskForm, benefit: e.target.value })} placeholder="z.B. Compliance" data-testid="input-task-benefit" />
              </div>
            </div>
            <div>
              <Label className="text-xs">Verantwortlich</Label>
              <Input value={taskForm.responsible} onChange={(e) => setTaskForm({ ...taskForm, responsible: e.target.value })} placeholder="Name / Rolle" data-testid="input-task-responsible" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddTask(false)}>Abbrechen</Button>
            <Button onClick={handleAddTask} disabled={!taskForm.title.trim() || createTaskMutation.isPending} data-testid="button-submit-task">
              {createTaskMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Hinzufügen"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!editingTask} onOpenChange={(open) => { if (!open) setEditingTask(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Aufgabe bearbeiten</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label className="text-xs">Aufgabenbezeichnung *</Label>
              <Input value={taskForm.title} onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })} data-testid="input-edit-task-title" />
            </div>
            <div>
              <Label className="text-xs">Beschreibung</Label>
              <Textarea value={taskForm.description} onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })} data-testid="input-edit-task-description" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs">Aufwand</Label>
                <Input value={taskForm.effort} onChange={(e) => setTaskForm({ ...taskForm, effort: e.target.value })} data-testid="input-edit-task-effort" />
              </div>
              <div>
                <Label className="text-xs">Nutzen</Label>
                <Input value={taskForm.benefit} onChange={(e) => setTaskForm({ ...taskForm, benefit: e.target.value })} data-testid="input-edit-task-benefit" />
              </div>
            </div>
            <div>
              <Label className="text-xs">Verantwortlich</Label>
              <Input value={taskForm.responsible} onChange={(e) => setTaskForm({ ...taskForm, responsible: e.target.value })} data-testid="input-edit-task-responsible" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingTask(null)}>Abbrechen</Button>
            <Button
              onClick={() => {
                if (editingTask) {
                  updateTaskMutation.mutate({ id: editingTask.id, data: taskForm });
                }
              }}
              disabled={!taskForm.title.trim() || updateTaskMutation.isPending}
              data-testid="button-update-task"
            >
              {updateTaskMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Aktualisieren"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showExtractDialog} onOpenChange={setShowExtractDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Upload className="w-5 h-5 text-primary" />
              Aufgaben aus Text erkennen
            </DialogTitle>
          </DialogHeader>
          <p className="text-xs text-muted-foreground">
            Fügen Sie hier Text ein (z.B. Stellenbeschreibung, Prozessdokumentation, Organigramm-Text).
            Die AI erkennt automatisch alle Aufgaben und Tätigkeiten.
          </p>
          <Textarea
            value={extractText}
            onChange={(e) => setExtractText(e.target.value)}
            placeholder="Text hier einfügen...&#10;&#10;Beispiel:&#10;Die Abteilung Vertrieb ist verantwortlich für die monatliche Erstellung von Verkaufsberichten, die Pflege der Kundendatenbank im CRM-System, die Durchführung von Quartals-Reviews..."
            className="min-h-[200px] text-xs"
            data-testid="input-extract-text"
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowExtractDialog(false)}>Abbrechen</Button>
            <Button onClick={handleExtractSubmit} disabled={!extractText.trim()} className="gap-1" data-testid="button-extract-submit">
              <Brain className="w-4 h-4" />
              Aufgaben erkennen
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function ExtractResultPanel({ data, onImport }: { data: any; onImport: (tasks: any[]) => void }) {
  const extractedTasks = data.tasks || [];
  return (
    <div className="space-y-3">
      {data.summary && (
        <div className="p-3 rounded-lg bg-primary/5 border border-primary/10">
          <p className="text-xs text-muted-foreground">{data.summary}</p>
        </div>
      )}
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold">{extractedTasks.length} Aufgaben erkannt</p>
        {extractedTasks.length > 0 && (
          <Button size="sm" onClick={() => onImport(extractedTasks)} className="gap-1" data-testid="button-import-all">
            <Plus className="w-3.5 h-3.5" />
            Alle importieren
          </Button>
        )}
      </div>
      {extractedTasks.map((t: any, i: number) => (
        <Card key={i} className="p-3">
          <p className="text-xs font-medium mb-1">{t.title}</p>
          {t.description && <p className="text-[10px] text-muted-foreground mb-1">{t.description}</p>}
          <div className="flex gap-2 text-[10px] text-muted-foreground">
            {t.effort && <span>Aufwand: {t.effort}</span>}
            {t.benefit && <span>Nutzen: {t.benefit}</span>}
            {t.responsible && <span>Verantw.: {t.responsible}</span>}
          </div>
        </Card>
      ))}
    </div>
  );
}

function DuplicatesResultPanel({ data }: { data: any }) {
  return (
    <div className="space-y-4">
      {data.duplicates?.length > 0 && (
        <div>
          <h4 className="text-xs font-semibold mb-2 text-red-600 dark:text-red-400 flex items-center gap-1">
            <Copy className="w-3 h-3" /> Duplikate ({data.duplicates.length})
          </h4>
          {data.duplicates.map((d: any, i: number) => (
            <Card key={i} className="p-3 mb-2 border-red-500/20">
              <div className="flex items-center gap-2 mb-1">
                {d.tasks?.map((t: string, j: number) => (
                  <Badge key={j} variant="secondary" className="text-[9px]">{t}</Badge>
                ))}
                {d.similarity && <Badge variant="outline" className="text-[9px]">{d.similarity}%</Badge>}
              </div>
              <p className="text-[10px] text-muted-foreground">{d.explanation}</p>
            </Card>
          ))}
        </div>
      )}
      {data.overlaps?.length > 0 && (
        <div>
          <h4 className="text-xs font-semibold mb-2 text-amber-600 dark:text-amber-400">Überlappungen ({data.overlaps.length})</h4>
          {data.overlaps.map((o: any, i: number) => (
            <Card key={i} className="p-3 mb-2 border-amber-500/20">
              <div className="flex items-center gap-2 mb-1">
                {o.tasks?.map((t: string, j: number) => (
                  <Badge key={j} variant="secondary" className="text-[9px]">{t}</Badge>
                ))}
              </div>
              <p className="text-[10px] text-muted-foreground">{o.overlapArea}: {o.explanation}</p>
            </Card>
          ))}
        </div>
      )}
      {data.consolidationSuggestions?.length > 0 && (
        <div>
          <h4 className="text-xs font-semibold mb-2 text-green-600 dark:text-green-400">Konsolidierungsvorschläge</h4>
          {data.consolidationSuggestions.map((c: any, i: number) => (
            <Card key={i} className="p-3 mb-2 border-green-500/20">
              <p className="text-xs font-medium mb-1">{c.newTitle}</p>
              <p className="text-[10px] text-muted-foreground mb-1">Zusammenlegen: {c.mergeTasks?.join(", ")}</p>
              <p className="text-[10px] text-muted-foreground">{c.reasoning}</p>
              {c.expectedSaving && <p className="text-[10px] text-green-600 dark:text-green-400 mt-1">Einsparung: {c.expectedSaving}</p>}
            </Card>
          ))}
        </div>
      )}
      {(!data.duplicates?.length && !data.overlaps?.length) && (
        <div className="text-center py-6">
          <CheckCircle2 className="w-8 h-8 text-green-500 mx-auto mb-2" />
          <p className="text-xs text-muted-foreground">Keine Duplikate oder Überlappungen gefunden</p>
        </div>
      )}
    </div>
  );
}

function BenchmarkResultPanel({ data }: { data: any }) {
  return (
    <div className="space-y-4">
      {data.benchmarkScore !== undefined && (
        <div className="flex items-center gap-3 p-3 rounded-lg bg-primary/5 border border-primary/10">
          <div className="text-2xl font-bold text-primary">{data.benchmarkScore}%</div>
          <div>
            <p className="text-xs font-semibold">Benchmark Score</p>
            <p className="text-[10px] text-muted-foreground">Übereinstimmung mit Best Practices</p>
          </div>
        </div>
      )}
      {data.missingTasks?.length > 0 && (
        <div>
          <h4 className="text-xs font-semibold mb-2 text-amber-600 dark:text-amber-400">Fehlende Aufgaben</h4>
          {data.missingTasks.map((t: any, i: number) => (
            <Card key={i} className="p-3 mb-2">
              <div className="flex items-center gap-2 mb-1">
                <p className="text-xs font-medium">{t.title}</p>
                <Badge variant={t.importance === "hoch" ? "destructive" : "secondary"} className="text-[9px]">{t.importance}</Badge>
              </div>
              <p className="text-[10px] text-muted-foreground">{t.description}</p>
              <p className="text-[10px] text-primary/80 mt-1">{t.reasoning}</p>
            </Card>
          ))}
        </div>
      )}
      {data.unusualTasks?.length > 0 && (
        <div>
          <h4 className="text-xs font-semibold mb-2 text-blue-600 dark:text-blue-400">Unübliche Aufgaben</h4>
          {data.unusualTasks.map((t: any, i: number) => (
            <Card key={i} className="p-3 mb-2">
              <p className="text-xs font-medium mb-1">{t.taskTitle}</p>
              <p className="text-[10px] text-muted-foreground">{t.assessment}</p>
              <p className="text-[10px] text-primary/80 mt-1">{t.recommendation}</p>
            </Card>
          ))}
        </div>
      )}
      {data.bestPractices?.length > 0 && (
        <div>
          <h4 className="text-xs font-semibold mb-2">Best Practices</h4>
          {data.bestPractices.map((bp: any, i: number) => (
            <Card key={i} className="p-3 mb-2">
              <div className="flex items-center gap-2 mb-1">
                <p className="text-xs font-medium">{bp.area}</p>
                <Badge variant={bp.priority === "hoch" ? "destructive" : "secondary"} className="text-[9px]">{bp.priority}</Badge>
              </div>
              <p className="text-[10px] text-muted-foreground">Aktuell: {bp.currentState}</p>
              <p className="text-[10px] text-green-600 dark:text-green-400 mt-1">Empfehlung: {bp.recommendation}</p>
            </Card>
          ))}
        </div>
      )}
      {data.overallAssessment && (
        <div className="p-3 rounded-lg bg-muted/50">
          <h4 className="text-xs font-semibold mb-1">Gesamtbewertung</h4>
          <p className="text-xs text-muted-foreground">{data.overallAssessment}</p>
        </div>
      )}
    </div>
  );
}

function AutoEvalResultPanel({ data, onApply }: { data: any; onApply: (evals: any[]) => void }) {
  const evaluations = data.evaluations || [];
  const resultLabels: Record<string, string> = {
    keep: "Behalten", remove: "Streichen", reduce: "Reduzieren",
    relocate: "Verlagern", optimize: "Optimieren",
  };
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold">{evaluations.length} Bewertungen</p>
        <Button size="sm" onClick={() => onApply(evaluations)} className="gap-1" data-testid="button-apply-all-evals">
          <Check className="w-3.5 h-3.5" />
          Alle übernehmen
        </Button>
      </div>
      {evaluations.map((ev: any, i: number) => (
        <Card key={i} className="p-3">
          <p className="text-xs font-medium mb-2">Aufgabe #{ev.taskId}</p>
          <div className="grid grid-cols-2 gap-2 text-[10px]">
            <div>
              <span className="text-muted-foreground">Notwendig:</span>
              <Badge variant="secondary" className="ml-1 text-[9px]">{ev.stepNecessary}</Badge>
            </div>
            <div>
              <span className="text-muted-foreground">Umfang:</span>
              <Badge variant="secondary" className="ml-1 text-[9px]">{ev.stepScope}</Badge>
            </div>
            <div>
              <span className="text-muted-foreground">Zuordnung:</span>
              <Badge variant="secondary" className="ml-1 text-[9px]">{ev.stepFunction}</Badge>
            </div>
            <div>
              <span className="text-muted-foreground">Ergebnis:</span>
              <Badge variant="outline" className="ml-1 text-[9px]">{resultLabels[ev.result] || ev.result}</Badge>
            </div>
          </div>
          {ev.resultReasoning && (
            <p className="text-[10px] text-muted-foreground mt-2">{ev.resultReasoning}</p>
          )}
        </Card>
      ))}
    </div>
  );
}

function OptimizeResultPanel({ data, tasks, updateTask }: { data: any; tasks: AufgabenkritikTask[]; updateTask: any }) {
  const { toast } = useToast();
  return (
    <div className="space-y-4">
      {data.overallAssessment && (
        <div className="p-3 rounded-lg bg-muted/50">
          <h4 className="text-xs font-semibold mb-1">Gesamtbewertung</h4>
          <p className="text-xs text-muted-foreground">{data.overallAssessment}</p>
        </div>
      )}
      {data.suggestions?.length > 0 && (
        <div>
          <h4 className="text-xs font-semibold mb-2">Empfehlungen</h4>
          {data.suggestions.map((s: any, i: number) => {
            const opt = RESULT_OPTIONS.find(r => r.value === s.recommendation);
            return (
              <Card key={i} className="p-3 mb-2">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-medium">{s.taskTitle}</span>
                  {opt && <Badge variant="secondary" className={`text-[9px] ${opt.color}`}>{opt.label}</Badge>}
                </div>
                <p className="text-[10px] text-muted-foreground mb-1">{s.reasoning}</p>
                {s.detail && <p className="text-[10px] text-primary/80">{s.detail}</p>}
                <Button
                  size="sm"
                  variant="outline"
                  className="mt-2 text-[10px] h-6"
                  onClick={() => {
                    const task = tasks.find(t => t.title === s.taskTitle);
                    if (task) {
                      updateTask.mutate({ id: task.id, data: { result: s.recommendation } });
                      toast({ title: `"${s.taskTitle}" auf "${opt?.label}" gesetzt` });
                    }
                  }}
                  data-testid={`button-apply-suggestion-${i}`}
                >
                  <Check className="w-3 h-3 mr-1" />
                  Übernehmen
                </Button>
              </Card>
            );
          })}
        </div>
      )}
      {data.synergyOpportunities?.length > 0 && (
        <div className="p-3 rounded-lg bg-blue-500/5 border border-blue-500/10">
          <h4 className="text-xs font-semibold mb-1 text-blue-600 dark:text-blue-400">Synergiepotenziale</h4>
          <ul className="text-[10px] text-muted-foreground space-y-1">
            {data.synergyOpportunities.map((s: string, i: number) => <li key={i}>&#8226; {s}</li>)}
          </ul>
        </div>
      )}
      {data.riskAssessment && (
        <div className="p-3 rounded-lg bg-amber-500/5 border border-amber-500/10">
          <h4 className="text-xs font-semibold mb-1 text-amber-600 dark:text-amber-400">Risikobewertung</h4>
          <p className="text-[10px] text-muted-foreground">{data.riskAssessment}</p>
        </div>
      )}
    </div>
  );
}

function ImpactResultPanel({ data }: { data: any }) {
  const riskColors: Record<string, string> = {
    niedrig: "text-green-500",
    mittel: "text-amber-500",
    hoch: "text-red-500",
    kritisch: "text-red-700",
  };
  return (
    <div className="space-y-4">
      {data.overallRiskLevel && (
        <div className={`flex items-center gap-2 p-3 rounded-lg border ${
          data.overallRiskLevel === "niedrig" ? "bg-green-500/5 border-green-500/20" :
          data.overallRiskLevel === "mittel" ? "bg-amber-500/5 border-amber-500/20" :
          "bg-red-500/5 border-red-500/20"
        }`}>
          <Shield className={`w-5 h-5 ${riskColors[data.overallRiskLevel] || ""}`} />
          <div>
            <p className="text-xs font-semibold">Gesamtrisiko: {data.overallRiskLevel.toUpperCase()}</p>
          </div>
        </div>
      )}
      {data.taskImpacts?.length > 0 && (
        <div>
          <h4 className="text-xs font-semibold mb-2">Auswirkungen pro Aufgabe</h4>
          {data.taskImpacts.map((ti: any, i: number) => (
            <Card key={i} className="p-3 mb-2">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-medium">{ti.taskTitle}</span>
                <Badge variant="secondary" className={`text-[9px] ${riskColors[ti.riskLevel] || ""}`}>{ti.riskLevel}</Badge>
                <Badge variant="outline" className="text-[9px]">{ti.action}</Badge>
              </div>
              {ti.dependencies?.length > 0 && (
                <p className="text-[10px] text-muted-foreground">Abhängigkeiten: {ti.dependencies.join(", ")}</p>
              )}
              {ti.risks?.map((r: string, j: number) => (
                <p key={j} className="text-[10px] text-red-500">&#9888; {r}</p>
              ))}
              {ti.mitigations?.map((m: string, j: number) => (
                <p key={j} className="text-[10px] text-green-600 dark:text-green-400">&#10003; {m}</p>
              ))}
              {ti.affectedDepartments?.length > 0 && (
                <p className="text-[10px] text-muted-foreground mt-1">Betroffene Abt.: {ti.affectedDepartments.join(", ")}</p>
              )}
            </Card>
          ))}
        </div>
      )}
      {data.complianceRisks?.length > 0 && (
        <div className="p-3 rounded-lg bg-red-500/5 border border-red-500/10">
          <h4 className="text-xs font-semibold mb-1 text-red-600 dark:text-red-400">Compliance-Risiken</h4>
          <ul className="text-[10px] text-muted-foreground space-y-1">
            {data.complianceRisks.map((r: string, i: number) => <li key={i}>&#9888; {r}</li>)}
          </ul>
        </div>
      )}
      {data.capacityImpact && (
        <div className="p-3 rounded-lg bg-blue-500/5 border border-blue-500/10">
          <h4 className="text-xs font-semibold mb-1 text-blue-600 dark:text-blue-400">Kapazitätsauswirkung</h4>
          <p className="text-[10px] text-muted-foreground">{data.capacityImpact}</p>
        </div>
      )}
      {data.recommendation && (
        <div className="p-3 rounded-lg bg-muted/50">
          <h4 className="text-xs font-semibold mb-1">Empfehlung</h4>
          <p className="text-[10px] text-muted-foreground">{data.recommendation}</p>
        </div>
      )}
    </div>
  );
}

function ActionPlanResultPanel({ data }: { data: any }) {
  return (
    <div className="space-y-4">
      {data.phases?.map((phase: any, i: number) => (
        <div key={i}>
          <div className="flex items-center gap-2 mb-2">
            <Badge variant="default" className="text-[10px]">{phase.name}</Badge>
            <span className="text-[10px] text-muted-foreground">{phase.timeframe}</span>
          </div>
          {phase.actions?.map((a: any, j: number) => (
            <Card key={j} className="p-3 mb-2 ml-2 border-l-2 border-primary/30">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-medium">{a.title}</span>
                <Badge variant={a.priority === "hoch" ? "destructive" : "secondary"} className="text-[9px]">{a.priority}</Badge>
              </div>
              <p className="text-[10px] text-muted-foreground">{a.description}</p>
              <div className="flex gap-3 mt-1 text-[10px] text-muted-foreground">
                {a.responsible && <span>Verantw.: {a.responsible}</span>}
                {a.effort && <span>Aufwand: {a.effort}</span>}
              </div>
              {a.expectedBenefit && (
                <p className="text-[10px] text-green-600 dark:text-green-400 mt-1">Nutzen: {a.expectedBenefit}</p>
              )}
              {a.relatedTasks?.length > 0 && (
                <p className="text-[10px] text-muted-foreground mt-1">Aufgaben: {a.relatedTasks.join(", ")}</p>
              )}
            </Card>
          ))}
        </div>
      ))}
      {data.totalEstimatedSavings && (
        <div className="p-3 rounded-lg bg-green-500/5 border border-green-500/10">
          <h4 className="text-xs font-semibold mb-1 text-green-600 dark:text-green-400">Geschätzte Gesamteinsparung</h4>
          <p className="text-xs font-medium">{data.totalEstimatedSavings}</p>
        </div>
      )}
      {data.kpis?.length > 0 && (
        <div>
          <h4 className="text-xs font-semibold mb-2">Erfolgsmessung (KPIs)</h4>
          {data.kpis.map((kpi: any, i: number) => (
            <Card key={i} className="p-2 mb-1">
              <div className="flex justify-between text-[10px]">
                <span className="font-medium">{kpi.metric}</span>
                <span className="text-primary">{kpi.target}</span>
              </div>
              {kpi.measurement && <p className="text-[10px] text-muted-foreground">{kpi.measurement}</p>}
            </Card>
          ))}
        </div>
      )}
      {data.prerequisites?.length > 0 && (
        <div className="p-3 rounded-lg bg-amber-500/5 border border-amber-500/10">
          <h4 className="text-xs font-semibold mb-1 text-amber-600 dark:text-amber-400">Voraussetzungen</h4>
          <ul className="text-[10px] text-muted-foreground space-y-1">
            {data.prerequisites.map((p: string, i: number) => <li key={i}>&#8226; {p}</li>)}
          </ul>
        </div>
      )}
    </div>
  );
}

function SummaryResultPanel({ data }: { data: any }) {
  return (
    <div className="space-y-4">
      {data.title && (
        <div className="p-3 rounded-lg bg-primary/5 border border-primary/10">
          <h4 className="text-sm font-semibold text-primary">{data.title}</h4>
          {data.date && <p className="text-[10px] text-muted-foreground">{data.date}</p>}
        </div>
      )}
      {data.executiveSummaryText && (
        <div className="p-3 rounded-lg bg-muted/50">
          <h4 className="text-xs font-semibold mb-1">Zusammenfassung</h4>
          <p className="text-xs text-muted-foreground leading-relaxed">{data.executiveSummaryText}</p>
        </div>
      )}
      {data.statistics && (
        <div>
          <h4 className="text-xs font-semibold mb-2">Statistik</h4>
          <div className="grid grid-cols-3 gap-2">
            <Card className="p-2 text-center">
              <p className="text-lg font-bold text-foreground">{data.statistics.total}</p>
              <p className="text-[9px] text-muted-foreground">Gesamt</p>
            </Card>
            <Card className="p-2 text-center">
              <p className="text-lg font-bold text-green-500">{data.statistics.keep}</p>
              <p className="text-[9px] text-muted-foreground">Behalten</p>
            </Card>
            <Card className="p-2 text-center">
              <p className="text-lg font-bold text-red-500">{data.statistics.remove}</p>
              <p className="text-[9px] text-muted-foreground">Streichen</p>
            </Card>
            <Card className="p-2 text-center">
              <p className="text-lg font-bold text-amber-500">{data.statistics.reduce}</p>
              <p className="text-[9px] text-muted-foreground">Reduzieren</p>
            </Card>
            <Card className="p-2 text-center">
              <p className="text-lg font-bold text-blue-500">{data.statistics.relocate}</p>
              <p className="text-[9px] text-muted-foreground">Verlagern</p>
            </Card>
            <Card className="p-2 text-center">
              <p className="text-lg font-bold text-purple-500">{data.statistics.optimize}</p>
              <p className="text-[9px] text-muted-foreground">Optimieren</p>
            </Card>
          </div>
          {data.statistics.efficiencyGain && (
            <div className="mt-2 p-2 rounded bg-green-500/5 text-center">
              <p className="text-xs font-medium text-green-600 dark:text-green-400">Effizienzgewinn: {data.statistics.efficiencyGain}</p>
            </div>
          )}
        </div>
      )}
      {data.keyFindings?.length > 0 && (
        <div>
          <h4 className="text-xs font-semibold mb-2">Kernerkenntnisse</h4>
          <ul className="space-y-1">
            {data.keyFindings.map((f: string, i: number) => (
              <li key={i} className="text-[10px] text-muted-foreground flex items-start gap-1">
                <CheckCircle2 className="w-3 h-3 text-primary shrink-0 mt-0.5" />
                {f}
              </li>
            ))}
          </ul>
        </div>
      )}
      {data.topRecommendations?.length > 0 && (
        <div>
          <h4 className="text-xs font-semibold mb-2">Top-Empfehlungen</h4>
          {data.topRecommendations.map((r: any, i: number) => (
            <Card key={i} className="p-3 mb-2">
              <div className="flex items-center gap-2 mb-1">
                <Badge variant="default" className="text-[9px]">#{r.priority}</Badge>
                <span className="text-xs font-medium">{r.action}</span>
                <Badge variant={r.urgency === "hoch" ? "destructive" : "secondary"} className="text-[9px]">{r.urgency}</Badge>
              </div>
              <p className="text-[10px] text-muted-foreground">{r.impact}</p>
            </Card>
          ))}
        </div>
      )}
      {data.estimatedSavings && (
        <div className="p-3 rounded-lg bg-green-500/5 border border-green-500/10">
          <h4 className="text-xs font-semibold mb-1 text-green-600 dark:text-green-400">Geschätzte Einsparung</h4>
          <p className="text-xs font-medium">{data.estimatedSavings}</p>
        </div>
      )}
      {data.nextSteps?.length > 0 && (
        <div>
          <h4 className="text-xs font-semibold mb-2">Nächste Schritte</h4>
          <ul className="space-y-1">
            {data.nextSteps.map((s: string, i: number) => (
              <li key={i} className="text-[10px] text-muted-foreground flex items-start gap-1">
                <ChevronRight className="w-3 h-3 text-primary shrink-0 mt-0.5" />
                {s}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
