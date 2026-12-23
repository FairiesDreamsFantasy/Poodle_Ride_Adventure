// SPDX-License-Identifier: GPL-3.0-or-later
// StorybookPaginationNarration.cs — C# 12 WCAG Contrast, Pagination, & iPadOS Narration Queue

using System;
using System.Collections.Generic;

namespace PoodleRideAdventure.Engine.Storybook
{
    public enum StorybookTheme { White = 0, Cream = 1, Night = 2 }
    public readonly record struct Rgb8(byte R, byte G, byte B);
    public readonly record struct ThemePalette(StorybookTheme Theme, Rgb8 Bg, Rgb8 Fg, Rgb8 Accent, double ContrastRatio, bool WcagAa, bool WcagAaa);
    public readonly record struct PageSpan(int StartWord, int WordCount, int LineCount);

    public static class StorybookLayoutEngine
    {
        public static double SrgbToLinear(byte ch)
        {
            double s = ch / 255.0;
            return s <= 0.04045 ? s / 12.92 : Math.Pow((s + 0.055) / 1.055, 2.4);
        }

        public static double RelativeLuminance(Rgb8 c) =>
            0.2126 * SrgbToLinear(c.R) + 0.7152 * SrgbToLinear(c.G) + 0.0722 * SrgbToLinear(c.B);

        public static double ContrastRatio(Rgb8 a, Rgb8 b)
        {
            double l1 = RelativeLuminance(a), l2 = RelativeLuminance(b);
            if (l1 < l2) (l1, l2) = (l2, l1);
            return (l1 + 0.05) / (l2 + 0.05);
        }

        public static ThemePalette ResolveTheme(StorybookTheme preferred, int hour24, int minute)
        {
            bool night = hour24 >= 16 || hour24 < 3 || (hour24 == 3 && minute == 0);
            var active = night ? StorybookTheme.Night : preferred;
            var (bg, fg, acc) = active switch
            {
                StorybookTheme.White => (new Rgb8(252, 252, 250), new Rgb8(24, 24, 28), new Rgb8(138, 90, 43)),
                StorybookTheme.Night => (new Rgb8(20, 18, 16), new Rgb8(234, 214, 180), new Rgb8(214, 162, 92)),
                _ => (new Rgb8(247, 239, 222), new Rgb8(44, 32, 20), new Rgb8(152, 88, 36))
            };
            double cr = ContrastRatio(bg, fg);
            return new ThemePalette(active, bg, fg, acc, cr, cr >= 4.5, cr >= 7.0);
        }

        public static List<PageSpan> Paginate(IReadOnlyList<int> wordLengths, int maxCharsPerLine, int maxLinesPerPage)
        {
            var pages = new List<PageSpan>();
            if (wordLengths.Count == 0 || maxCharsPerLine < 8 || maxLinesPerPage <= 0) return pages;

            int lineChars = 0, pageLines = 1, pageStart = 0;
            for (int i = 0; i < wordLengths.Count; i++)
            {
                int w = Math.Min(wordLengths[i], maxCharsPerLine);
                int needed = lineChars == 0 ? w : lineChars + 1 + w;
                if (needed > maxCharsPerLine)
                {
                    pageLines++;
                    if (pageLines > maxLinesPerPage)
                    {
                        pages.Add(new PageSpan(pageStart, i - pageStart, maxLinesPerPage));
                        pageStart = i;
                        pageLines = 1;
                    }
                    lineChars = w;
                }
                else
                {
                    lineChars = needed;
                }
            }
            if (pageStart < wordLengths.Count)
                pages.Add(new PageSpan(pageStart, wordLengths.Count - pageStart, pageLines));

            if (pages.Count >= 2)
            {
                var last = pages[^1];
                var prev = pages[^2];
                if (last.LineCount == 1 && last.WordCount == 1 && prev.WordCount > 4)
                {
                    pages[^2] = prev with { WordCount = prev.WordCount - 1 };
                    pages[^1] = last with { StartWord = last.StartWord - 1, WordCount = last.WordCount + 1 };
                }
            }
            return pages;
        }
    }
}
