/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { FormEvent, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Calculator,
  CheckCircle2,
  RotateCcw,
  XCircle,
} from 'lucide-react';

type VerdictType = 'pass' | 'retake' | 'fail';

interface CalculationResult {
  kind: 'valid';
  baseScore: number;
  bonusScore: number;
  passingScore: number;
  totalScore: number;
  verdict: VerdictType;
  verdictLabel: '합격' | '보충 시험' | '불합격';
  shortfall: number;
}

interface ValidationError {
  kind: 'error';
  message: string;
}

type ResultState = CalculationResult | ValidationError | null;

function formatScore(value: number): string {
  const normalized = Number(value.toFixed(6));
  return Number.isInteger(normalized)
    ? normalized.toLocaleString('ko-KR')
    : normalized.toLocaleString('ko-KR', { maximumFractionDigits: 6 });
}

function parseNonNegativeScore(raw: string): number | null {
  const trimmed = raw.trim();
  if (trimmed === '') {
    return null;
  }
  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed) || parsed < 0) {
    return null;
  }
  return parsed;
}

export default function App() {
  const [baseInput, setBaseInput] = useState('');
  const [bonusInput, setBonusInput] = useState('');
  const [passingInput, setPassingInput] = useState('');
  const [result, setResult] = useState<ResultState>(null);

  const handleCalculate = (e: FormEvent) => {
    e.preventDefault();

    const baseScore = parseNonNegativeScore(baseInput);
    const bonusScore = parseNonNegativeScore(bonusInput);
    const passingScore = parseNonNegativeScore(passingInput);

    if (baseScore === null || bonusScore === null || passingScore === null) {
      setResult({
        kind: 'error',
        message: '값을 확인해 주세요',
      });
      return;
    }

    const totalScore = Number((baseScore + bonusScore).toFixed(6));
    const retakeLowerBound = Number((passingScore - 10).toFixed(6));
    const shortfall = Number((passingScore - totalScore).toFixed(6));

    let verdict: VerdictType;
    let verdictLabel: '합격' | '보충 시험' | '불합격';

    if (totalScore >= passingScore) {
      verdict = 'pass';
      verdictLabel = '합격';
    } else if (totalScore >= retakeLowerBound) {
      verdict = 'retake';
      verdictLabel = '보충 시험';
    } else {
      verdict = 'fail';
      verdictLabel = '불합격';
    }

    setResult({
      kind: 'valid',
      baseScore,
      bonusScore,
      passingScore,
      totalScore,
      verdict,
      verdictLabel,
      shortfall: shortfall > 0 ? shortfall : 0,
    });
  };

  const handleReset = () => {
    setBaseInput('');
    setBonusInput('');
    setPassingInput('');
    setResult(null);
  };

  const getScaleMetrics = (res: CalculationResult) => {
    const scaleMax = Math.max(res.passingScore * 1.2, res.totalScore, 100);
    const totalPct = Math.min(100, Math.max(0, (res.totalScore / scaleMax) * 100));
    const passingPct = Math.min(100, Math.max(0, (res.passingScore / scaleMax) * 100));
    const retakeStart = Math.max(0, res.passingScore - 10);
    const retakeStartPct = Math.min(100, Math.max(0, (retakeStart / scaleMax) * 100));
    return { scaleMax, totalPct, passingPct, retakeStart, retakeStartPct };
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* 맨 위 제목 줄: 앱 제목/유형 + 오른쪽 끝 제작자 표기 */}
      <header className="sticky top-0 z-20 bg-slate-900 text-white border-b border-slate-800">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
          <h1 className="text-lg sm:text-xl font-bold tracking-tight text-white">
            합격 점수 계산기 (A형)
          </h1>
          <span className="text-xs sm:text-sm font-medium text-slate-200 whitespace-nowrap shrink-0">
            제작자: 이현수
          </span>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-6 py-8 sm:py-10 flex flex-col gap-8">
        <section aria-label="점수 입력 및 판정 결과" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* 왼쪽: 점수 입력 폼 */}
          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="mb-6">
                <h2 className="text-lg font-semibold text-slate-900">점수 입력</h2>
                <p className="mt-1 text-sm text-slate-500">
                  각 항목에 0 이상의 숫자를 입력한 뒤 계산하기를 눌러 주세요.
                </p>
              </div>

              <form onSubmit={handleCalculate} noValidate className="space-y-5">
                <div>
                  <label
                    htmlFor="base-score"
                    className="block text-sm font-medium text-slate-700 mb-1.5"
                  >
                    기본 점수
                  </label>
                  <div className="relative">
                    <input
                      id="base-score"
                      type="number"
                      step="any"
                      inputMode="decimal"
                      value={baseInput}
                      onChange={(e) => setBaseInput(e.target.value)}
                      placeholder="예: 72"
                      className="w-full h-11 pl-4 pr-11 rounded-lg border border-slate-300 bg-white text-slate-900 tabular-nums text-base placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-colors"
                    />
                    <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-sm text-slate-400">
                      점
                    </span>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="bonus-score"
                    className="block text-sm font-medium text-slate-700 mb-1.5"
                  >
                    가산점
                  </label>
                  <div className="relative">
                    <input
                      id="bonus-score"
                      type="number"
                      step="any"
                      inputMode="decimal"
                      value={bonusInput}
                      onChange={(e) => setBonusInput(e.target.value)}
                      placeholder="예: 5"
                      className="w-full h-11 pl-4 pr-11 rounded-lg border border-slate-300 bg-white text-slate-900 tabular-nums text-base placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-colors"
                    />
                    <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-sm text-slate-400">
                      점
                    </span>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="passing-score"
                    className="block text-sm font-medium text-slate-700 mb-1.5"
                  >
                    합격 기준 점수
                  </label>
                  <div className="relative">
                    <input
                      id="passing-score"
                      type="number"
                      step="any"
                      inputMode="decimal"
                      value={passingInput}
                      onChange={(e) => setPassingInput(e.target.value)}
                      placeholder="예: 80"
                      className="w-full h-11 pl-4 pr-11 rounded-lg border border-slate-300 bg-white text-slate-900 tabular-nums text-base placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-colors"
                    />
                    <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-sm text-slate-400">
                      점
                    </span>
                  </div>
                </div>

                <div className="pt-2 flex items-center gap-3">
                  <button
                    type="submit"
                    className="flex-1 h-11 px-5 rounded-lg bg-blue-700 hover:bg-blue-800 active:bg-blue-900 text-white font-medium text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
                  >
                    <Calculator className="w-4 h-4" aria-hidden="true" />
                    <span>계산하기</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="h-11 px-4 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-medium text-sm inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
                  >
                    <RotateCcw className="w-4 h-4" aria-hidden="true" />
                    <span>초기화</span>
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* 오른쪽: 계산 및 판정 결과 */}
          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="mb-6 flex items-center justify-between gap-2">
                <h2 className="text-lg font-semibold text-slate-900">계산 결과</h2>
                {result?.kind === 'valid' && (
                  <span className="text-xs text-slate-500 tabular-nums">
                    기준 점수 {formatScore(result.passingScore)}점
                  </span>
                )}
              </div>

              {result === null && (
                <div className="py-12 flex flex-col items-center justify-center text-center border border-dashed border-slate-200 rounded-lg bg-slate-50/60 px-6">
                  <Calculator className="w-8 h-8 text-slate-400 mb-3" aria-hidden="true" />
                  <p className="text-sm font-medium text-slate-700">
                    점수를 입력하고 계산하기를 눌러 주세요
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    총점, 합격 여부 판정, 부족 점수가 이곳에 표시됩니다.
                  </p>
                </div>
              )}

              {result?.kind === 'error' && (
                <div
                  role="alert"
                  className="py-10 px-6 rounded-lg border border-rose-200 bg-rose-50/70 flex flex-col items-center justify-center text-center"
                >
                  <AlertCircle className="w-8 h-8 text-rose-600 mb-3" aria-hidden="true" />
                  <p className="text-base font-semibold text-rose-800">{result.message}</p>
                  <p className="mt-1 text-xs text-rose-700">
                    빈칸이 있거나 음수가 입력된 항목이 있는지 확인해 주세요.
                  </p>
                </div>
              )}

              {result?.kind === 'valid' && (() => {
                const { scaleMax, totalPct, passingPct, retakeStart, retakeStartPct } =
                  getScaleMetrics(result);

                const verdictConfig = {
                  pass: {
                    surface: 'bg-emerald-50 border-emerald-200',
                    text: 'text-emerald-800',
                    subText: 'text-emerald-700',
                    barColor: 'bg-emerald-600',
                    Icon: CheckCircle2,
                  },
                  retake: {
                    surface: 'bg-amber-50 border-amber-200',
                    text: 'text-amber-900',
                    subText: 'text-amber-800',
                    barColor: 'bg-amber-500',
                    Icon: AlertTriangle,
                  },
                  fail: {
                    surface: 'bg-rose-50 border-rose-200',
                    text: 'text-rose-900',
                    subText: 'text-rose-800',
                    barColor: 'bg-rose-600',
                    Icon: XCircle,
                  },
                }[result.verdict];

                const VerdictIcon = verdictConfig.Icon;

                return (
                  <div className="space-y-6">
                    {/* 총점 + 판정 핵심 표시 */}
                    <div
                      role="status"
                      aria-live="polite"
                      className={`p-5 rounded-lg border ${verdictConfig.surface}`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <div>
                          <div className="text-xs font-medium text-slate-600">총점</div>
                          <div className="mt-0.5 text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 tabular-nums">
                            {formatScore(result.totalScore)}점
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <VerdictIcon
                            className={`w-6 h-6 shrink-0 ${verdictConfig.text}`}
                            aria-hidden="true"
                          />
                          <div className="text-right">
                            <div className="text-xs font-medium text-slate-600">판정</div>
                            <div className={`text-xl font-bold ${verdictConfig.text}`}>
                              {result.verdictLabel}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* 부족분 안내: 합격이 아닐 때만 표시 */}
                      {result.verdict !== 'pass' && (
                        <div className={`mt-4 pt-3 border-t border-black/10 text-sm font-semibold ${verdictConfig.subText} tabular-nums`}>
                          합격까지 {formatScore(result.shortfall)}점 부족
                        </div>
                      )}
                    </div>

                    {/* 세부 점수 내역 */}
                    <div className="grid grid-cols-3 gap-3 text-center">
                      <div className="py-3 px-2 rounded-lg bg-slate-50 border border-slate-200/80">
                        <div className="text-xs text-slate-500">기본 점수</div>
                        <div className="mt-1 text-base font-semibold text-slate-900 tabular-nums">
                          {formatScore(result.baseScore)}점
                        </div>
                      </div>
                      <div className="py-3 px-2 rounded-lg bg-slate-50 border border-slate-200/80">
                        <div className="text-xs text-slate-500">가산점</div>
                        <div className="mt-1 text-base font-semibold text-slate-900 tabular-nums">
                          +{formatScore(result.bonusScore)}점
                        </div>
                      </div>
                      <div className="py-3 px-2 rounded-lg bg-slate-50 border border-slate-200/80">
                        <div className="text-xs text-slate-500">합격 기준</div>
                        <div className="mt-1 text-base font-semibold text-slate-900 tabular-nums">
                          {formatScore(result.passingScore)}점
                        </div>
                      </div>
                    </div>

                    {/* 기준 대비 위치 시각화 바 */}
                    <div>
                      <div className="flex items-center justify-between text-xs text-slate-500 mb-2 tabular-nums">
                        <span>0점</span>
                        <span>보충 시험 구간 ({formatScore(retakeStart)}점~)</span>
                        <span>합격 ({formatScore(result.passingScore)}점)</span>
                      </div>
                      <div className="relative h-3 w-full rounded-full bg-slate-100 overflow-hidden border border-slate-200">
                        {/* 보충 시험 구간 음영 */}
                        <div
                          className="absolute top-0 bottom-0 bg-amber-200/70"
                          style={{
                            left: `${retakeStartPct}%`,
                            width: `${Math.max(0, passingPct - retakeStartPct)}%`,
                          }}
                        />
                        {/* 실제 총점 바 */}
                        <div
                          className={`relative h-full transition-all duration-200 ${verdictConfig.barColor}`}
                          style={{ width: `${totalPct}%` }}
                        />
                        {/* 합격 기준선 마커 */}
                        <div
                          className="absolute top-0 bottom-0 w-0.5 bg-slate-800"
                          style={{ left: `${passingPct}%` }}
                          title={`합격 기준: ${formatScore(result.passingScore)}점`}
                        />
                      </div>
                      <div className="mt-1.5 flex justify-end text-xs text-slate-400 tabular-nums">
                        척도 최대: {formatScore(scaleMax)}점
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        </section>

        {/* 하단 판정 기준 안내 */}
        <section
          aria-label="판정 규칙 안내"
          className="bg-white border border-slate-200 rounded-xl px-6 py-5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 text-sm">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <div className="font-semibold text-slate-900">합격</div>
                <div className="text-xs text-slate-500 mt-0.5 tabular-nums">
                  총점 ≥ 합격 기준 점수
                </div>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <div className="font-semibold text-slate-900">보충 시험</div>
                <div className="text-xs text-slate-500 mt-0.5 tabular-nums">
                  기준 점수 − 10 ≤ 총점 &lt; 기준 점수
                </div>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <XCircle className="w-4 h-4 text-rose-600 mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <div className="font-semibold text-slate-900">불합격</div>
                <div className="text-xs text-slate-500 mt-0.5 tabular-nums">
                  총점 &lt; 기준 점수 − 10
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
