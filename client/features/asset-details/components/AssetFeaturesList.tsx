import React from "react";
import { Tag } from "lucide-react";
import { AssetDetails } from "../../assets-catalog/types/assets";

interface AssetFeaturesListProps {
  selectedAsset: AssetDetails;
}

export const AssetFeaturesList: React.FC<AssetFeaturesListProps> = ({
  selectedAsset,
}) => {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-sm text-slate-900">
      <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
        <Tag size={18} className="text-cyan-600" />
        Karakteristike / Oprema
      </h2>
      {selectedAsset.assetFeatures && selectedAsset.assetFeatures.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {selectedAsset.assetFeatures.map((item) => (
            <div
              key={item.feature_id}
              className="bg-slate-50/70 border border-slate-200 p-3.5 rounded-xl flex items-center justify-between gap-3"
            >
              <span className="text-sm font-medium text-slate-800">
                {item.feature.name}
              </span>
              <span className="text-xs font-mono font-semibold text-cyan-700 bg-cyan-50 px-2.5 py-1 rounded-lg border border-cyan-200 shrink-0">
                +{Number(item.price_impact).toLocaleString()}{" "}
                {selectedAsset.currency}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-slate-500">
          Nema evidentiranih karakteristika.
        </p>
      )}
    </div>
  );
};
