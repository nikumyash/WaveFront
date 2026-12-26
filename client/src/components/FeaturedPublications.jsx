import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { customAxios } from "../utils/axios";

const FeaturedPublications = () => {
    const [series, setSeries] = useState([]);

    useEffect(() => {
        customAxios.get("/series")
            .then((res) => setSeries((res?.data?.series || []).slice(0, 3)))
            .catch(() => {});
    }, []);

    if (!series.length) return null;

    return (
        <div className="w-full">
            <h2 className="text-[15px] font-semibold text-[#242424] mb-4">Publications &amp; Series</h2>
            <div className="flex flex-col divide-y divide-gray-100">
                {series.map((s) => (
                    <Link
                        key={s.slug}
                        to={`/series/${s.slug}`}
                        className="py-3 first:pt-0 group"
                    >
                        <div className="flex items-center gap-2 mb-1">
                            <div className="w-4 h-4 rounded-full bg-gray-200 overflow-hidden flex items-center justify-center text-[9px] font-semibold flex-none">
                                {s.owner?.profileImg
                                    ? <img src={s.owner.profileImg} alt={s.owner.name} className="w-full h-full object-cover" />
                                    : s.owner?.name?.[0]?.toUpperCase()}
                            </div>
                            <span className="text-xs text-[#6b6b6b] truncate">{s.owner?.name}</span>
                        </div>
                        <p className="text-sm font-bold text-[#242424] group-hover:underline leading-snug line-clamp-1">
                            {s.title}
                        </p>
                        <p className="text-xs text-[#6b6b6b] mt-0.5">
                            {s.stories?.length || 0} {s.stories?.length === 1 ? "part" : "parts"}
                        </p>
                    </Link>
                ))}
            </div>
            <Link to="/series" className="inline-block mt-2 text-[#1a8917] text-xs font-medium hover:underline">
                See all publications
            </Link>
        </div>
    );
};

export default FeaturedPublications;
