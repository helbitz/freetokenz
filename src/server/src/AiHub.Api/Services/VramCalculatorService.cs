using AiHub.Domain;
using AiHub.Domain.Common;
using AiHub.Domain.Entities;
using AiHub.Shared.Dtos;

namespace AiHub.Api.Services;

public class VramCalculatorService
{
    public VramCalcResult Calculate(int parameterCountB, int quantizationBits, long contextWindow = 32768,
        int numGpus = 1, bool cpuOffload = false)
    {
        var paramCount = (long)parameterCountB * 1_000_000_000L;
        var bytesPerParam = quantizationBits / 8.0;
        var weightMemoryGb = paramCount * bytesPerParam / (1024.0 * 1024.0 * 1024.0);
        var hiddenDim = (int)(4 * Math.Pow(Math.Max(1, parameterCountB), 2.0 / 3.0) * 0.5);
        var kvCacheGb = 2 * hiddenDim * contextWindow * 2 * bytesPerParam / (1024.0 * 1024.0 * 1024.0);
        var runtimeOverheadGb = cpuOffload ? 1.0 : 2.0;
        var gpuOverheadGb = numGpus * 0.5;
        var totalVramGb = weightMemoryGb + kvCacheGb + runtimeOverheadGb + gpuOverheadGb;
        var ramGb = cpuOffload ? weightMemoryGb + kvCacheGb : kvCacheGb * 0.1;

        return new VramCalcResult
        {
            ParameterCountB = parameterCountB, QuantizationBits = quantizationBits,
            ContextWindow = contextWindow, NumGpus = numGpus, CpuOffload = cpuOffload,
            WeightMemoryGb = Math.Round(weightMemoryGb, 1),
            KvCacheGb = Math.Round(kvCacheGb, 1), RuntimeOverheadGb = Math.Round(runtimeOverheadGb, 1),
            TotalVramGb = Math.Round(totalVramGb, 1), RamGb = Math.Round(ramGb, 1),
            Confidence = ConfidenceLevel.Estimated.ToString()
        };
    }

    public CanRunResult CanRun(double availableVramGb, double requiredVramGb, int numGpus = 1)
    {
        var totalRequired = requiredVramGb + numGpus * 0.5;
        var effectiveVram = availableVramGb * numGpus * 0.9;
        var canRun = totalRequired <= effectiveVram;
        var ratio = canRun ? (effectiveVram - totalRequired) / effectiveVram : 0;
        string label = canRun ? (ratio > 0.4 ? "Excellent fit" : ratio > 0.2 ? "Good fit" : "Tight fit") : "No";
        return new CanRunResult
        {
            CanRun = canRun, Label = label,
            RequiredVramGb = Math.Round(totalRequired, 1), AvailableVramGb = Math.Round(availableVramGb, 1),
            TotalAvailableVramGb = Math.Round(availableVramGb * numGpus, 1),
            SafetyMarginPercent = canRun ? (int)(ratio * 100) : (int)(-((totalRequired - effectiveVram) / effectiveVram * 100)),
            Confidence = ConfidenceLevel.Estimated.ToString()
        };
    }
}