'use client'

import { useEffect, useState } from "react";
import IProductVariantModel from "@/models/product/variant/IProductVariantModel";

const BackgroundCarousel = ({ data }: { data: IProductVariantModel }) => {
    const images = data?.images ?? [];
    const slides = images.length > 0 ? [...images, images[0]] : [];

    const [currentIndex, setCurrentIndex] = useState(0);
    const [withTransition, setWithTransition] = useState(true);

    useEffect(() => {
        if (images.length <= 1) {
            setCurrentIndex(0);
            return;
        }

        setCurrentIndex(0);
        setWithTransition(true);

        const interval = setInterval(() => {
            setCurrentIndex(prev => prev + 1);
        }, 3500);

        return () => clearInterval(interval);
    }, [images.length, data?.id]);

    useEffect(() => {
        if (slides.length > 1 && currentIndex === slides.length - 1) {
            const timeout = setTimeout(() => {
                setWithTransition(false);
                setCurrentIndex(0);
            }, 900);
            return () => clearTimeout(timeout);
        } else {
            setWithTransition(true);
        }
    }, [currentIndex, slides.length]);

    const activeDot = images.length > 0 ? currentIndex % images.length : 0;

    return (
        <div className="relative w-full h-full overflow-hidden bg-[var(--accent-soft)]">
            {slides.map((src, index) => (
                <div
                    key={index}
                    className={`absolute inset-0 bg-cover bg-center ${
                        withTransition ? "transition-transform duration-[900ms] ease-in-out" : ""
                    }`}
                    style={{
                        backgroundImage: `url(${src})`,
                        transform: `translateX(${(index - currentIndex) * 100}%)`,
                    }}
                />
            ))}
            <div className="absolute inset-0 bg-black/25 md:bg-black/35 pointer-events-none" />

            {images.length > 1 && (
                <div className="absolute bottom-9 md:bottom-6 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
                    {images.map((_, idx) => (
                        <button
                            key={idx}
                            type="button"
                            aria-label={`Photo ${idx + 1}`}
                            onClick={() => {
                                setWithTransition(true);
                                setCurrentIndex(idx);
                            }}
                            className={`h-2 rounded-full transition-all cursor-pointer ${
                                activeDot === idx ? "w-6 bg-white" : "w-2 bg-white/60"
                            }`}
                        />
                    ))}
                </div>
            )}
        </div>
    );
};

export default BackgroundCarousel;
