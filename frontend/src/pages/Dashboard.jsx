import React, { useEffect, useState } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, BarChart, Bar } from "recharts";
import { useAuth } from "../contexts/AuthContext";
import { api } from "../services/api";
import PageHeader from "../components/PageHeader";
import { exportarDashboard } from "../utils/exportUtils";
import ExportGroup from "../components/ExportGroup";
import CourseFilter from "../components/CourseFilter";
import { useCursos } from "../hooks/useCursos";
import ChartContainer from "../components/ChartContainer";
import { SkeletonCard, SkeletonChart } from "../components/Skeleton";
import KPICard from "../components/KPICard";
import { Users, AlertTriangle, TrendingDown, GraduationCap } from "lucide-react";
import RetentionMap from "../components/RetentionMap";

export default function Dashboard() {
  const { user } = useAuth();
  const userName = user?.nome || "Usuário SARA";
  const [filtroCurso, setFiltroCurso] = useState("");
  const { cursos } = useCursos();

  const [dados, setDados] = useState({
    total_alunos: 0,
    total_cursando: 0,
    total_retidos: 0,
    total_retidos_tr1: 0,
    total_retidos_tr2: 0,
    grafico: [],
    grafico_semestres: [],
    grafico_cursos: [],
    grafico_materias: [],
    grafico_ira: [],
    grafico_municipios: [],
  });

  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    const carregarDashboard = async () => {
      setCarregando(true);
      try {
        const url = filtroCurso ? `/api/alunos/dashboard?curso_id=${filtroCurso}` : "/api/alunos/dashboard";
        const response = await api.get(url);
        setDados(response.data);
      } catch (error) {
        console.error("Erro ao carregar Dashboard:", error);
      } finally {
        setCarregando(false);
      }
    };
    carregarDashboard();
  }, [filtroCurso]);

  // Taxas sobre os alunos matriculados (não formados), como na PROGRAD/UFC e em Silva (2026).
  // TR1 e TR2 são grupos excludentes; juntos formam a retenção pelo tempo.
  const percentualMatriculados = (n) => dados.total_cursando > 0
    ? (((n || 0) / dados.total_cursando) * 100).toFixed(1)
    : "0.0";

  const totalTR2 = dados.total_retidos_tr2 || 0;
  const totalTR1 = dados.total_retidos_tr1 ?? Math.max((dados.total_retidos || 0) - totalTR2, 0);
  const taxaRetencao = percentualMatriculados(dados.total_retidos);
  const taxaTR1 = percentualMatriculados(totalTR1);
  const taxaTR2 = percentualMatriculados(totalTR2);

  const gerarRelatorioDashboard = (tipo) => {
    const nomeCurso = filtroCurso ? cursos.find(c => String(c.id) === String(filtroCurso))?.nome : "Todos os Cursos (Visão Geral)";
    exportarDashboard(tipo, dados, nomeCurso, taxaRetencao, taxaTR1, taxaTR2);
  };


    const cards = [
    {
      title: "Total de alunos",
      value: dados.total_alunos,
      icon: <Users size={18} />,
    },
    {
      title: "Alunos matriculados",
      value: dados.total_cursando,
      icon: <GraduationCap size={18} />,
      subtitle: "Não formados; base das taxas",
    },
    {
      title: "Retidos pelo tempo",
      value: dados.total_retidos,
      icon: <AlertTriangle size={18} />,
      subtitle: "Acima do prazo padrão (TR1 + TR2)",
      highlightColorClass: "text-[#EF4444]",
    },
    {
      title: "Taxa de retenção pelo tempo",
      value: `${taxaRetencao}%`,
      icon: <TrendingDown size={18} />,
      subtitle: "TR1 + TR2, sobre os matriculados",
      highlightColorClass: "text-[#EF4444]",
    },
    {
      title: "Taxa de retenção 1 (TR1)",
      value: `${taxaTR1}%`,
      icon: <TrendingDown size={18} />,
      subtitle: `${totalTR1} alunos acima do prazo padrão, ainda no prazo máximo`,
      highlightColorClass: "text-[#EF4444]",
    },
    {
      title: "Taxa de retenção 2 (TR2)",
      value: `${taxaTR2}%`,
      icon: <AlertTriangle size={18} />,
      subtitle: `${totalTR2} alunos acima do prazo máximo`,
      highlightColorClass: "text-[#B91C1C]",
    },
  ];


  return (
    <div className="font-figtree">
      <PageHeader
        tag="Painel Central"
        title={`Olá, ${userName}.`}
        description="Bem-vindo ao Sistema de Análise e Monitoramento da Retenção Acadêmica."
      />

      <div className="flex flex-col md:flex-row justify-end items-center gap-4 mb-6 -mt-2">
        <ExportGroup onExport={gerarRelatorioDashboard} />
        <CourseFilter value={filtroCurso} onChange={setFiltroCurso} cursos={cursos} label="Filtrar Curso" />
      </div>


      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {carregando ? (
          <>
            <SkeletonCard /><SkeletonCard /><SkeletonCard /><SkeletonCard /><SkeletonCard /><SkeletonCard />
          </>
        ) : (
          cards.map((card, idx) => (
            <KPICard
              key={idx}
              title={card.title}
              value={card.value}
              subtitle={card.subtitle}
              icon={card.icon}
              highlightColorClass={card.highlightColorClass}
            />
          ))
        )}
      </div>
      {/* NÍVEL 2: Visão Macro (Curso/Matérias) + Evolução Temporal (Ano de Ingresso) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {carregando ? (
          <SkeletonChart />
        ) : !filtroCurso ? (
          <ChartContainer
            title="Retenção por Curso"
            subtitle="Número de alunos retidos em cada curso da unidade."
            height={280}
          >
            <BarChart
              data={dados.grafico_cursos}
              layout="vertical"
              margin={{ top: 5, right: 25, left: 10, bottom: 5 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                horizontal={true}
                vertical={false}
                stroke="#E5E7EB"
              />
              <XAxis type="number" stroke="#9CA3AF" tick={{ fontSize: 12 }} />
              <YAxis
                dataKey="curso"
                type="category"
                stroke="#9CA3AF"
                tick={{ fontSize: 11, fontWeight: 600, fill: "#4B5563" }}
                width={175}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#fff",
                  border: "1px solid #E5E7EB",
                  borderRadius: "6px",
                  padding: "8px 10px",
                  fontSize: "12px",
                }}
                cursor={{ fill: "#F9FAFB" }}
              />
              <Legend
                wrapperStyle={{ paddingTop: "10px" }}
                iconType="circle"
              />
              <Bar
                name="Alunos Retidos"
                dataKey="retidos"
                fill="#EF4444"
                radius={[0, 4, 4, 0]}
                barSize={24}
              />
            </BarChart>
          </ChartContainer>
        ) : (
          <ChartContainer
            title="Disciplinas com Maior Reprovação"
            subtitle="Principais disciplinas associadas à retenção no curso."
            height={280}
          >
            <BarChart
              data={dados.grafico_materias}
              layout="vertical"
              margin={{ top: 5, right: 25, left: 10, bottom: 5 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                horizontal={true}
                vertical={false}
                stroke="#E5E7EB"
              />
              <XAxis type="number" stroke="#9CA3AF" tick={{ fontSize: 12 }} />
              <YAxis
                dataKey="materia"
                type="category"
                stroke="#9CA3AF"
                tick={{ fontSize: 11, fontWeight: 600, fill: "#4B5563" }}
                width={185}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#fff",
                  border: "1px solid #E5E7EB",
                  borderRadius: "6px",
                  padding: "8px 10px",
                  fontSize: "12px",
                }}
                cursor={{ fill: "#F9FAFB" }}
              />
              <Legend
                wrapperStyle={{ paddingTop: "10px" }}
                iconType="circle"
              />
              <Bar
                name="Total de Reprovações"
                dataKey="reprovacoes"
                fill="#EF4444"
                radius={[0, 4, 4, 0]}
                barSize={24}
              />
            </BarChart>
          </ChartContainer>
        )}

        {carregando ? (
          <SkeletonChart />
        ) : (
          <ChartContainer
            title="Retenção por Ano de Ingresso"
            subtitle="Comparativo entre alunos ingressantes e retidos ao longo dos anos."
            height={280}
          >
            <LineChart
              data={dados.grafico}
              margin={{ top: 5, right: 10, left: -20, bottom: 5 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#E5E7EB"
              />
              <XAxis
                dataKey="ano"
                stroke="#9CA3AF"
                tick={{ fontSize: 12 }}
                tickMargin={10}
              />
              <YAxis stroke="#9CA3AF" tick={{ fontSize: 11 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#fff",
                  border: "1px solid #E5E7EB",
                  borderRadius: "6px",
                  padding: "8px 10px",
                  fontSize: "12px",
                }}
              />
              <Legend
                wrapperStyle={{ paddingTop: "10px" }}
                iconType="circle"
              />
              <Line
                name="Ingressantes"
                type="monotone"
                dataKey="total"
                stroke="#1D4ED8"
                strokeWidth={2}
                dot={{ r: 3 }}
                activeDot={{ r: 5 }}
              />
              <Line
                name="Retidos"
                type="monotone"
                dataKey="retidos"
                stroke="#EF4444"
                strokeWidth={2}
                dot={{ r: 3 }}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          </ChartContainer>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {carregando ? (
          <SkeletonChart />
        ) : (
          <ChartContainer
            title="Retenção por Semestre"
            subtitle="Distribuição dos alunos retidos conforme o semestre cursado."
            height={280}
          >
            <BarChart
              data={dados.grafico_semestres}
              margin={{ top: 5, right: 10, left: -20, bottom: 5 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#E5E7EB"
              />
              <XAxis
                dataKey="semestre"
                stroke="#9CA3AF"
                tick={{ fontSize: 12 }}
                tickMargin={10}
              />
              <YAxis stroke="#9CA3AF" tick={{ fontSize: 11 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#fff",
                  border: "1px solid #E5E7EB",
                  borderRadius: "6px",
                  padding: "8px 10px",
                  fontSize: "12px",
                }}
                cursor={{ fill: "#F9FAFB" }}
              />
              <Legend
                wrapperStyle={{ paddingTop: "10px" }}
                iconType="circle"
              />
              <Bar
                name="Alunos Retidos"
                dataKey="retidos"
                fill="#EF4444"
                radius={[4, 4, 0, 0]}
                barSize={26}
              />
            </BarChart>
          </ChartContainer>
        )}

        {carregando ? (
          <SkeletonChart />
        ) : (
          <ChartContainer
            title="Retenção por Faixa de Rendimento (IRA)"
            subtitle="Comparativo entre alunos regulares e retidos por faixa de IRA."
            height={280}
          >
            <BarChart
              data={dados.grafico_ira}
              margin={{ top: 5, right: 10, left: -20, bottom: 5 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#E5E7EB"
              />
              <XAxis
                dataKey="faixa"
                stroke="#9CA3AF"
                tick={{ fontSize: 12 }}
                tickMargin={10}
              />
              <YAxis stroke="#9CA3AF" tick={{ fontSize: 11 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#fff",
                  border: "1px solid #E5E7EB",
                  borderRadius: "6px",
                  padding: "8px 10px",
                  fontSize: "12px",
                }}
                cursor={{ fill: "#F9FAFB" }}
              />
              <Legend
                wrapperStyle={{ paddingTop: "10px" }}
                iconType="circle"
              />
              <Bar
                name="Em Fluxo Regular"
                dataKey="regulares"
                fill="#1D4ED8"
                radius={[4, 4, 0, 0]}
                barSize={26}
              />
              <Bar
                name="Retidos"
                dataKey="retidos"
                fill="#EF4444"
                radius={[4, 4, 0, 0]}
                barSize={26}
              />
            </BarChart>
          </ChartContainer>
        )}
      </div>

      <div className="mb-8">
        {carregando ? (
          <SkeletonChart />
        ) : (
          <RetentionMap dados={dados.grafico_municipios} />
        )}
      </div>
    </div>
  );
}