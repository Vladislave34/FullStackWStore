'use client'

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

const images = [
    "/_3acab0d4-9150-429e-93df-2f4888a33c42.jpeg",
    "/_30e15f1d-e709-4c45-986f-f535ec82942c.jpeg",
    "/_980d4e4b-4068-4bbd-bde0-00c31728f117.jpeg"
];

const Carousel = () => {
    const [current, setCurrent] = useState(0);
    const [direction, setDirection] = useState<"left" | "right">("right");
    const prevRef = useRef(0);

    useEffect(() => {
        const interval = setInterval(() => {
            prevRef.current = current;
            setDirection("right");

            setCurrent(prev =>
                prev === images.length - 1 ? 0 : prev + 1
            );
        }, 4000);

        return () => clearInterval(interval);
    }, [current]);

    const goTo = (index: number) => {
        if (index === current) return;

        prevRef.current = current;
        setDirection(index > current ? "right" : "left");
        setCurrent(index);
    };

    return (
        <div className="relative w-full h-56 sm:h-72 md:h-full md:min-h-[351px] overflow-hidden">
            {images.map((src, index) => {
                let className = "translate-x-full opacity-0";

                if (index === current) {
                    className = "translate-x-0 opacity-100 z-20";
                } else if (index === prevRef.current) {
                    className =
                        direction === "right"
                            ? "-translate-x-full opacity-0 z-10"
                            : "translate-x-full opacity-0 z-10";
                }

                return (
                    <div
                        key={index}
                        className={`
                            absolute inset-0
                            transition-all duration-700 ease-in-out
                            ${className}
                        `}
                    >
                        <Image
                            src={src}
                            alt={`slide-${index + 1}`}
                            fill
                            className="object-cover"
                            priority={index === 0}
                        />
                    </div>
                );
            })}

            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2">
                {images.map((_, index) => (
                    <button
                        key={index}
                        type="button"
                        aria-label={`Slide ${index + 1}`}
                        onClick={() => goTo(index)}
                        className={`h-2 rounded-full transition-all cursor-pointer ${
                            index === current ? "w-6 bg-white" : "w-2 bg-white/60 hover:bg-white/80"
                        }`}
                    />
                ))}
            </div>
        </div>
    );
};

export default Carousel;
