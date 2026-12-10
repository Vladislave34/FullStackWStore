"use client"

import React, { useState } from 'react';
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    ResponsiveContainer,
} from 'recharts';
import { statisticsApi } from "@/services/statisticsService";
import CustomSelect from "@/app/[lng]/UI/SelectButton";
import { useT } from "next-i18next/client";

const formatDate = (isoString: string) => {
    const d = new Date(isoString);
    return `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}`;
};

interface CustomDotProps {
    cx?: number;
    cy?: number;
    payload?: {
        interval: number;
        value: number;
        dateLabel: string;
    };
}

const CustomDot = (props: CustomDotProps) => {
    const { cx, cy, payload } = props;
    if (!cy) return null;
    return (
        <g>
            <circle cx={cx} cy={cy} r={4} fill="var(--price)" stroke="var(--surface)" strokeWidth={1.5} />
            <text
                x={cx}
                y={cy - 12}
                textAnchor="middle"
                fontSize={11}
                fontWeight={600}
                fill="var(--text)"
            >
                {payload?.value}
            </text>
        </g>
    );
};

export default function IncomeAreaChart() {
    const { t } = useT('statistics');
    const times = ["30", "60", "90", "180", "365"];
    const [period, setPeriod] = useState<string | null>("30");
    const { data: rawData, isLoading, isError } = statisticsApi.useGetStatisticsQuery(Number(period));

    if (isLoading) {
        return (
            <div className="w-full h-[340px] sm:h-[440px] rounded-2xl p-4 sm:p-5 border border-[var(--border)] bg-[var(--surface)] animate-pulse" />
        );
    }

    if (isError || !rawData) {
        return (
            <div className="w-full h-[220px] rounded-2xl p-5 border border-[var(--border)] bg-[var(--surface)] flex items-center justify-center text-sm text-[var(--sale)]">
                {t('income_area_chart')}
            </div>
        );
    }

    const chartData = rawData.map((item, i) => ({
        interval: i + 1,
        value: item.income,
        dateLabel: formatDate(item.startDate),
    }));

    return (
        <div className="w-full h-[360px] sm:h-[460px] rounded-2xl p-4 sm:p-5 border border-[var(--border)] bg-[var(--surface)] flex flex-col gap-3">
            <div className="flex flex-col sm:flex-row sm:items-center w-full justify-between gap-3">
                <h2 className="text-base sm:text-lg font-semibold tracking-tight text-[var(--text)]">
                    {t('income_area_chart')}
                </h2>
                <div className="w-full sm:w-36">
                    <CustomSelect
                        label={t("period")}
                        name={t("period")}
                        options={times}
                        value={period}
                        onChange={(v) => setPeriod(v ?? "30")}
                    />
                </div>
            </div>
            <div className="flex-1 min-h-0 w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                        data={chartData}
                        margin={{ top: 28, right: 16, left: -12, bottom: 24 }}
                    >
                        <CartesianGrid stroke="var(--border)" />
                        <XAxis
                            dataKey="dateLabel"
                            type="category"
                            stroke="var(--muted)"
                            tick={{ fontSize: 11, angle: -45, textAnchor: 'end', fill: 'var(--muted)' }}
                            height={52}
                            interval="preserveStartEnd"
                        />
                        <YAxis
                            stroke="var(--muted)"
                            tick={{ fontSize: 11, fill: 'var(--muted)' }}
                            domain={[0, 'dataMax + 500']}
                        />
                        <Area
                            type="linear"
                            dataKey="value"
                            stroke="var(--price)"
                            strokeWidth={2.5}
                            fill="var(--price)"
                            fillOpacity={0.25}
                            dot={<CustomDot />}
                            activeDot={false}
                            isAnimationActive={false}
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}
