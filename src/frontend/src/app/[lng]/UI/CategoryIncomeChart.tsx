"use client"

import React from 'react';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    ResponsiveContainer,
    Cell,
} from 'recharts';
import { statisticsApi } from "@/services/statisticsService";
import { useT } from "next-i18next/client";

interface CategoryIncomeItem {
    startDate: string;
    endDate: string;
    category: string;
    categoryUk: string;
    income: number;
}

interface CustomBarLabelProps {
    x?: number;
    y?: number;
    width?: number;
    value?: number;
}

const CustomBarLabel = (props: CustomBarLabelProps) => {
    const { x, y, width, value } = props;
    if (x === undefined || y === undefined || width === undefined) return null;
    return (
        <text
            x={x + width / 2}
            y={y - 8}
            textAnchor="middle"
            fontSize={11}
            fontWeight={600}
            fill="var(--text)"
        >
            {value}
        </text>
    );
};

export default function CategoryIncomeChart({ lng }: { lng: string }) {
    const { t } = useT('statistics');
    const { data: rawData, isLoading, isError } = statisticsApi.useGetStatisticsByCategoryQuery();

    if (isLoading) {
        return (
            <div className="w-full h-[340px] sm:h-[440px] rounded-2xl p-4 sm:p-5 border border-[var(--border)] bg-[var(--surface)] animate-pulse" />
        );
    }

    if (isError || !rawData) {
        return (
            <div className="w-full h-[220px] rounded-2xl p-5 border border-[var(--border)] bg-[var(--surface)] flex items-center justify-center text-sm text-[var(--sale)]">
                {t('category_income_chart')}
            </div>
        );
    }

    const chartData = (rawData as CategoryIncomeItem[]).map((item) => ({
        name: lng === "en" ? item.category : item.categoryUk,
        income: item.income,
    }));

    return (
        <div className="w-full h-[340px] sm:h-[440px] rounded-2xl p-4 sm:p-5 border border-[var(--border)] bg-[var(--surface)] flex flex-col gap-3">
            <h2 className="text-base sm:text-lg font-semibold tracking-tight text-[var(--text)]">
                {t('category_income_chart')}
            </h2>
            <div className="flex-1 min-h-0 w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                        data={chartData}
                        margin={{ top: 24, right: 16, left: -12, bottom: 16 }}
                    >
                        <CartesianGrid stroke="var(--border)" vertical={false} />
                        <XAxis
                            dataKey="name"
                            stroke="var(--muted)"
                            tick={{ fontSize: 11, fill: 'var(--muted)' }}
                        />
                        <YAxis
                            stroke="var(--muted)"
                            tick={{ fontSize: 11, fill: 'var(--muted)' }}
                            domain={[0, 'dataMax + 500']}
                        />
                        <Bar
                            dataKey="income"
                            fill="var(--price)"
                            radius={[6, 6, 0, 0]}
                            maxBarSize={56}
                            label={<CustomBarLabel />}
                            isAnimationActive={false}
                        >
                            {chartData.map((_, i) => (
                                <Cell key={i} fill="var(--price)" />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}
