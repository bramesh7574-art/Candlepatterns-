import { useState } from 'react';

export type SvgPatternKind =
  | 'bullish-engulfing'
  | 'bearish-engulfing'
  | 'inside-bar'
  | 'marubozu'
  | 'bullish-harami'
  | 'bearish-harami'
  | 'evening-star'
  | 'morning-star'
  | 'hammer'
  | 'hanging-man'
  | 'inverted-hammer'
  | 'shooting-star'
  | 'piercing-line'
  | 'dark-cloud-cover'
  | 'three-white-soldiers'
  | 'three-black-crows'
  | 'tweezer-top'
  | 'tweezer-bottom'
  | 'rising-three-methods'
  | 'falling-three-methods'
  | 'doji'
  | 'spinning-top'
  | 'three-inside-up'
  | 'three-inside-down'
  | 'tri-star'
  | 'breakout-trend';

interface CandlePoint {
  label: string;
  open: number;
  high: number;
  low: number;
  close: number;
  highlight?: boolean;
}

interface PatternSpec {
  candles: CandlePoint[];
  setupRange: [number, number];
  direction: 'bullish' | 'bearish' | 'indecision';
  levelLine?: { price: number; color: string; startIdx?: number; label: string };
  levelLine2?: { price: number; color: string; startIdx?: number; label: string };
}

const PATTERN_SERIES: Record<SvgPatternKind, PatternSpec> = {
  'bullish-engulfing': {
    setupRange: [3, 4],
    direction: 'bullish',
    candles: [
      { label: 'Bar 1', open: 118, high: 119, low: 113.5, close: 114.5 },
      { label: 'Bar 2', open: 114.5, high: 115.5, low: 109.5, close: 110.5 },
      { label: 'Bar 3', open: 110.5, high: 111.5, low: 105.5, close: 106.5 },
      { label: 'Setup', open: 106.5, high: 107.5, low: 102.5, close: 103.5, highlight: true },
      { label: 'Engulf', open: 102.5, high: 110.5, low: 101.8, close: 109.5, highlight: true },
      { label: 'Confirm', open: 109.5, high: 114.5, low: 108.5, close: 113.5 },
      { label: 'Follow', open: 113.5, high: 118, low: 112.5, close: 117 },
    ],
    levelLine: { price: 101.8, color: '#0F766E', startIdx: 2, label: 'Support' },
  },
  'bearish-engulfing': {
    setupRange: [4, 5],
    direction: 'bearish',
    candles: [
      { label: 'Bar 1', open: 100, high: 105, low: 99, close: 104 },
      { label: 'Bar 2', open: 104, high: 109, low: 103, close: 108 },
      { label: 'Bar 3', open: 108, high: 112, low: 106, close: 111 },
      { label: 'Bar 4', open: 111, high: 116, low: 110, close: 114.5 },
      { label: 'Setup', open: 114, high: 117.5, low: 113, close: 116.5, highlight: true },
      { label: 'Engulf', open: 117.5, high: 118.5, low: 110.5, close: 111.5, highlight: true },
      { label: 'Follow', open: 111.5, high: 112.5, low: 106.5, close: 107.5 },
      { label: 'Bar 8', open: 107.5, high: 109, low: 104, close: 105 },
    ],
    levelLine: { price: 117.5, color: '#B42318', startIdx: 2, label: 'Resistance' },
  },
  'inside-bar': {
    setupRange: [2, 4],
    direction: 'bullish',
    candles: [
      { label: 'Bar 1', open: 98, high: 103, low: 97, close: 102 },
      { label: 'Bar 2', open: 102, high: 106, low: 100, close: 105 },
      { label: 'Mother', open: 104, high: 116, low: 102.5, close: 114, highlight: true },
      { label: 'Inside 1', open: 112, high: 113.5, low: 107, close: 108.5, highlight: true },
      { label: 'Inside 2', open: 108.5, high: 112, low: 108, close: 111, highlight: true },
      { label: 'Break', open: 111, high: 120, low: 110.5, close: 119 },
      { label: 'Bar 7', open: 119, high: 123, low: 117.5, close: 121.5 },
      { label: 'Bar 8', open: 121.5, high: 125, low: 120, close: 124 },
    ],
    levelLine: { price: 116, color: '#0F766E', startIdx: 2, label: 'Mother High' },
    levelLine2: { price: 102.5, color: '#B42318', startIdx: 2, label: 'Mother Low' },
  },
  marubozu: {
    setupRange: [3, 3],
    direction: 'bullish',
    candles: [
      { label: 'Bar 1', open: 101, high: 103, low: 99, close: 100 },
      { label: 'Bar 2', open: 100, high: 102.5, low: 98.5, close: 101 },
      { label: 'Bar 3', open: 101, high: 103.5, low: 99.5, close: 102 },
      { label: 'Marubozu', open: 102, high: 116, low: 102, close: 116, highlight: true },
      { label: 'Bar 5', open: 116, high: 119.5, low: 114.5, close: 118 },
      { label: 'Bar 6', open: 118, high: 121, low: 116.5, close: 120.5 },
      { label: 'Bar 7', open: 120.5, high: 123, low: 118.5, close: 122 },
    ],
    levelLine: { price: 109, color: '#0F766E', startIdx: 3, label: '50% Mid' },
  },
  'bullish-harami': {
    setupRange: [3, 4],
    direction: 'bullish',
    candles: [
      { label: 'Bar 1', open: 122, high: 123, low: 117, close: 118 },
      { label: 'Bar 2', open: 118, high: 119, low: 112.5, close: 113.5 },
      { label: 'Bar 3', open: 113.5, high: 115, low: 109, close: 110 },
      { label: 'Mother', open: 111, high: 112, low: 98, close: 99, highlight: true },
      { label: 'Harami', open: 102.5, high: 107.2, low: 101.8, close: 106.5, highlight: true },
      { label: 'Confirm', open: 106.5, high: 113, low: 105.8, close: 112 },
      { label: 'Bar 7', open: 112, high: 116.5, low: 111, close: 115.5 },
    ],
    levelLine: { price: 98, color: '#0F766E', startIdx: 2, label: 'Support' },
    levelLine2: { price: 105, color: '#475569', startIdx: 3, label: 'Midpoint' },
  },
  'bearish-harami': {
    setupRange: [3, 4],
    direction: 'bearish',
    candles: [
      { label: 'Bar 1', open: 98, high: 103, low: 97, close: 102 },
      { label: 'Bar 2', open: 102, high: 107.5, low: 101, close: 106.5 },
      { label: 'Bar 3', open: 106.5, high: 111, low: 105.5, close: 110 },
      { label: 'Mother', open: 109, high: 122, low: 108, close: 121, highlight: true },
      { label: 'Harami', open: 117.5, high: 118.2, low: 112.8, close: 113.5, highlight: true },
      { label: 'Confirm', open: 113.5, high: 114.2, low: 107, close: 108 },
      { label: 'Bar 7', open: 108, high: 109, low: 103.5, close: 104.5 },
    ],
    levelLine: { price: 122, color: '#B42318', startIdx: 2, label: 'Resistance' },
    levelLine2: { price: 112.8, color: '#475569', startIdx: 3, label: 'Break Trigger' },
  },
  'evening-star': {
    setupRange: [3, 5],
    direction: 'bearish',
    candles: [
      { label: 'Bar 1', open: 98, high: 102, low: 97, close: 101 },
      { label: 'Bar 2', open: 101, high: 106, low: 100, close: 105 },
      { label: 'Bar 3', open: 105, high: 110, low: 104, close: 109 },
      { label: 'Rally', open: 109, high: 119.5, low: 108.5, close: 119, highlight: true },
      { label: 'Star', open: 120.5, high: 123, low: 119.5, close: 121.2, highlight: true },
      { label: 'Drop', open: 119.2, high: 119.8, low: 110.5, close: 111.5, highlight: true },
      { label: 'Follow', open: 111.5, high: 112.5, low: 106, close: 107 },
    ],
    levelLine: { price: 123, color: '#B42318', startIdx: 3, label: 'Star High' },
    levelLine2: { price: 114, color: '#475569', startIdx: 3, label: '50% Mid' },
  },
  'morning-star': {
    setupRange: [2, 4],
    direction: 'bullish',
    candles: [
      { label: 'Bar 1', open: 122, high: 123, low: 116.5, close: 117.5 },
      { label: 'Bar 2', open: 117.5, high: 118.5, low: 112, close: 113 },
      { label: 'Drop', open: 113, high: 114, low: 103.5, close: 104.5, highlight: true },
      { label: 'Star', open: 102.8, high: 103.8, low: 100.5, close: 102.1, highlight: true },
      { label: 'Surge', open: 104.2, high: 112.2, low: 103.5, close: 111.5, highlight: true },
      { label: 'Follow', open: 111.5, high: 117, low: 110.5, close: 116 },
      { label: 'Bar 7', open: 116, high: 120.5, low: 115, close: 119.5 },
    ],
    levelLine: { price: 100.5, color: '#0F766E', startIdx: 2, label: 'Star Low' },
    levelLine2: { price: 108.8, color: '#475569', startIdx: 2, label: '50% Mid' },
  },
  hammer: {
    setupRange: [3, 3],
    direction: 'bullish',
    candles: [
      { label: 'Bar 1', open: 121, high: 122, low: 116, close: 117 },
      { label: 'Bar 2', open: 117, high: 118, low: 111.5, close: 112.5 },
      { label: 'Bar 3', open: 112.5, high: 113.5, low: 106.5, close: 107.5 },
      { label: 'Hammer', open: 106.2, high: 108.2, low: 98.5, close: 107.8, highlight: true },
      { label: 'Confirm', open: 108, high: 114, low: 107.2, close: 113 },
      { label: 'Follow', open: 113, high: 118, low: 112, close: 117 },
      { label: 'Bar 7', open: 117, high: 121.5, low: 116, close: 120.5 },
    ],
    levelLine: { price: 98.5, color: '#0F766E', startIdx: 2, label: 'Support Floor' },
  },
  'hanging-man': {
    setupRange: [4, 4],
    direction: 'bearish',
    candles: [
      { label: 'Bar 1', open: 98, high: 102.5, low: 97.5, close: 102 },
      { label: 'Bar 2', open: 102, high: 107, low: 101, close: 106 },
      { label: 'Bar 3', open: 106, high: 111.5, low: 105.5, close: 110.5 },
      { label: 'Bar 4', open: 110.5, high: 116, low: 110, close: 115 },
      { label: 'Hanging', open: 117.2, high: 118, low: 107.5, close: 115.6, highlight: true },
      { label: 'Confirm', open: 115.2, high: 116, low: 108.5, close: 109.5 },
      { label: 'Follow', open: 109.5, high: 110.5, low: 103.5, close: 104.5 },
    ],
    levelLine: { price: 118, color: '#B42318', startIdx: 2, label: 'Resistance' },
  },
  'inverted-hammer': {
    setupRange: [4, 4],
    direction: 'bullish',
    candles: [
      { label: 'Bar 1', open: 121, high: 122, low: 116.5, close: 117.5 },
      { label: 'Bar 2', open: 117.5, high: 118.5, low: 112, close: 113 },
      { label: 'Bar 3', open: 113, high: 114, low: 107.5, close: 108.5 },
      { label: 'Bar 4', open: 108.5, high: 109.5, low: 102.5, close: 103.5 },
      { label: 'Inv Hammer', open: 102, high: 112.5, low: 101.2, close: 103.8, highlight: true },
      { label: 'Confirm', open: 104, high: 111.5, low: 103.5, close: 110.5 },
      { label: 'Follow', open: 110.5, high: 116, low: 109.5, close: 115 },
    ],
    levelLine: { price: 101.2, color: '#0F766E', startIdx: 2, label: 'Support' },
  },
  'shooting-star': {
    setupRange: [3, 3],
    direction: 'bearish',
    candles: [
      { label: 'Bar 1', open: 99, high: 104, low: 98, close: 103 },
      { label: 'Bar 2', open: 103, high: 109, low: 102, close: 108 },
      { label: 'Bar 3', open: 108, high: 114, low: 107, close: 113 },
      { label: 'Shoot Star', open: 113.5, high: 122.5, low: 112.2, close: 112.8, highlight: true },
      { label: 'Confirm', open: 112.5, high: 113.5, low: 106.5, close: 107.5 },
      { label: 'Follow', open: 107.5, high: 108.5, low: 101.5, close: 102.5 },
      { label: 'Bar 7', open: 102.5, high: 104, low: 99, close: 100 },
    ],
    levelLine: { price: 118.5, color: '#B42318', startIdx: 2, label: 'Resistance' },
  },
  'piercing-line': {
    setupRange: [3, 4],
    direction: 'bullish',
    candles: [
      { label: 'Bar 1', open: 122, high: 123, low: 117.5, close: 118.5 },
      { label: 'Bar 2', open: 118.5, high: 119.5, low: 113, close: 114 },
      { label: 'Bar 3', open: 114, high: 115, low: 109.5, close: 110.5 },
      { label: 'Drop', open: 111, high: 112, low: 100.5, close: 101.5, highlight: true },
      { label: 'Pierce', open: 99, high: 109.5, low: 98.5, close: 108.5, highlight: true },
      { label: 'Follow', open: 108.5, high: 114, low: 107.8, close: 113 },
      { label: 'Bar 7', open: 113, high: 118, low: 112, close: 117 },
    ],
    levelLine: { price: 106.25, color: '#0F766E', startIdx: 3, label: '50% Mid' },
  },
  'dark-cloud-cover': {
    setupRange: [3, 4],
    direction: 'bearish',
    candles: [
      { label: 'Bar 1', open: 98, high: 103, low: 97, close: 102 },
      { label: 'Bar 2', open: 102, high: 107.5, low: 101, close: 106.5 },
      { label: 'Bar 3', open: 106.5, high: 111, low: 105.5, close: 110 },
      { label: 'Surge', open: 109.5, high: 120, low: 108.5, close: 119, highlight: true },
      { label: 'Cloud', open: 121.5, high: 122.2, low: 111, close: 112, highlight: true },
      { label: 'Follow', open: 112, high: 113, low: 106.5, close: 107.5 },
      { label: 'Bar 7', open: 107.5, high: 108.5, low: 103, close: 104 },
    ],
    levelLine: { price: 114.25, color: '#B42318', startIdx: 3, label: '50% Mid' },
  },
  'three-white-soldiers': {
    setupRange: [2, 4],
    direction: 'bullish',
    candles: [
      { label: 'Bar 1', open: 104, high: 105, low: 99, close: 100 },
      { label: 'Bar 2', open: 100, high: 101.5, low: 97, close: 98 },
      { label: 'Soldier 1', open: 98.5, high: 106.5, low: 98, close: 105.8, highlight: true },
      { label: 'Soldier 2', open: 103.5, high: 113.5, low: 103, close: 112.8, highlight: true },
      { label: 'Soldier 3', open: 110.2, high: 120.5, low: 109.5, close: 119.8, highlight: true },
      { label: 'Confirm', open: 119.8, high: 123, low: 118.2, close: 121.8 },
      { label: 'Follow', open: 121.8, high: 125.5, low: 120.5, close: 124.8 },
    ],
    levelLine: { price: 98, color: '#0F766E', startIdx: 1, label: 'Base Support' },
  },
  'three-black-crows': {
    setupRange: [2, 4],
    direction: 'bearish',
    candles: [
      { label: 'Bar 1', open: 116, high: 121, low: 115, close: 120 },
      { label: 'Bar 2', open: 120, high: 123.5, low: 118.5, close: 122 },
      { label: 'Crow 1', open: 121.2, high: 122, low: 113.5, close: 114.2, highlight: true },
      { label: 'Crow 2', open: 116.5, high: 117.2, low: 106.5, close: 107.2, highlight: true },
      { label: 'Crow 3', open: 109.8, high: 110.5, low: 99.5, close: 100.2, highlight: true },
      { label: 'Confirm', open: 100.2, high: 102, low: 97, close: 98.2 },
      { label: 'Follow', open: 98.2, high: 99.5, low: 94.5, close: 95.2 },
    ],
    levelLine: { price: 122, color: '#B42318', startIdx: 1, label: 'Peak Ceiling' },
  },
  'tweezer-top': {
    setupRange: [3, 4],
    direction: 'bearish',
    candles: [
      { label: 'Bar 1', open: 98, high: 103, low: 97, close: 102 },
      { label: 'Bar 2', open: 102, high: 107.5, low: 101, close: 106.5 },
      { label: 'Bar 3', open: 106.5, high: 112.5, low: 105.5, close: 111.5 },
      { label: 'Top 1', open: 111.5, high: 119.5, low: 110.5, close: 117, highlight: true },
      { label: 'Top 2', open: 117, high: 119.5, low: 109.5, close: 110.5, highlight: true },
      { label: 'Follow', open: 110.5, high: 112, low: 105, close: 106 },
      { label: 'Bar 7', open: 106, high: 107, low: 101.5, close: 102.5 },
    ],
    levelLine: { price: 119.5, color: '#B42318', startIdx: 2, label: 'Matched High' },
  },
  'tweezer-bottom': {
    setupRange: [3, 4],
    direction: 'bullish',
    candles: [
      { label: 'Bar 1', open: 120, high: 121, low: 115.5, close: 116.5 },
      { label: 'Bar 2', open: 116.5, high: 117.5, low: 111, close: 112 },
      { label: 'Bar 3', open: 112, high: 113, low: 106.5, close: 107.5 },
      { label: 'Bottom 1', open: 107.5, high: 108.5, low: 99.5, close: 101.8, highlight: true },
      { label: 'Bottom 2', open: 102, high: 109.8, low: 99.5, close: 108.5, highlight: true },
      { label: 'Follow', open: 108.5, high: 114, low: 107.5, close: 113 },
      { label: 'Bar 7', open: 113, high: 118, low: 112, close: 117 },
    ],
    levelLine: { price: 99.5, color: '#0F766E', startIdx: 2, label: 'Matched Low' },
  },
  'rising-three-methods': {
    setupRange: [1, 4],
    direction: 'bullish',
    candles: [
      { label: 'Bar 1', open: 97, high: 101.5, low: 96, close: 100.5 },
      { label: 'Base', open: 100.5, high: 115, low: 100, close: 114, highlight: true },
      { label: 'Rest 1', open: 113, high: 113.5, low: 109.2, close: 110, highlight: true },
      { label: 'Rest 2', open: 110.2, high: 111.5, low: 106.5, close: 107.5, highlight: true },
      { label: 'Rest 3', open: 107.8, high: 108.5, low: 103.5, close: 104.5, highlight: true },
      { label: 'Breakout', open: 105.5, high: 121.5, low: 104.5, close: 120.5 },
      { label: 'Follow', open: 120.5, high: 124.5, low: 119, close: 123.5 },
    ],
    levelLine: { price: 115, color: '#0F766E', startIdx: 1, label: 'Breakout High' },
    levelLine2: { price: 100, color: '#475569', startIdx: 1, label: 'Base Low' },
  },
  'falling-three-methods': {
    setupRange: [1, 4],
    direction: 'bearish',
    candles: [
      { label: 'Bar 1', open: 123, high: 124, low: 118.5, close: 119.5 },
      { label: 'Base', open: 119.5, high: 120, low: 105, close: 106, highlight: true },
      { label: 'Rest 1', open: 107, high: 110.8, low: 106.5, close: 110, highlight: true },
      { label: 'Rest 2', open: 109.8, high: 113.5, low: 108.5, close: 112.5, highlight: true },
      { label: 'Rest 3', open: 112.2, high: 116.5, low: 111.5, close: 115.5, highlight: true },
      { label: 'Breakdown', open: 114.5, high: 115.5, low: 98.5, close: 99.5 },
      { label: 'Follow', open: 99.5, high: 101, low: 95.5, close: 96.5 },
    ],
    levelLine: { price: 105, color: '#B42318', startIdx: 1, label: 'Break Low' },
    levelLine2: { price: 120, color: '#475569', startIdx: 1, label: 'Base High' },
  },
  doji: {
    setupRange: [3, 3],
    direction: 'indecision',
    candles: [
      { label: 'Bar 1', open: 101, high: 106, low: 100, close: 105 },
      { label: 'Bar 2', open: 105, high: 110.5, low: 104, close: 109.5 },
      { label: 'Bar 3', open: 109.5, high: 115, low: 108.5, close: 114 },
      { label: 'Doji', open: 114.8, high: 120, low: 109.2, close: 114.9, highlight: true },
      { label: 'Pause', open: 114.9, high: 116.8, low: 112.5, close: 113.8 },
      { label: 'Resolve', open: 113.8, high: 114.5, low: 107.8, close: 108.8 },
      { label: 'Follow', open: 108.8, high: 110, low: 104, close: 105.2 },
    ],
    levelLine: { price: 120, color: '#475569', startIdx: 2, label: 'Range High' },
    levelLine2: { price: 109.2, color: '#475569', startIdx: 2, label: 'Range Low' },
  },
  'spinning-top': {
    setupRange: [3, 3],
    direction: 'indecision',
    candles: [
      { label: 'Bar 1', open: 98, high: 103, low: 97, close: 102 },
      { label: 'Bar 2', open: 102, high: 107.5, low: 101.2, close: 106.5 },
      { label: 'Bar 3', open: 106.5, high: 112, low: 105.5, close: 111 },
      { label: 'Spin Top', open: 112, high: 119, low: 106.5, close: 113.2, highlight: true },
      { label: 'Bar 5', open: 113, high: 116, low: 109.5, close: 111 },
      { label: 'Bar 6', open: 111, high: 113.5, low: 107.5, close: 109.5 },
      { label: 'Bar 7', open: 109.5, high: 112.5, low: 106.5, close: 111 },
    ],
    levelLine: { price: 119, color: '#475569', startIdx: 3, label: 'Top Wick' },
    levelLine2: { price: 106.5, color: '#475569', startIdx: 3, label: 'Low Wick' },
  },
  'three-inside-up': {
    setupRange: [2, 3],
    direction: 'bullish',
    candles: [
      { label: 'Bar 1', open: 122, high: 123, low: 116.5, close: 117.5 },
      { label: 'Bar 2', open: 117.5, high: 118.5, low: 111.5, close: 112.5 },
      { label: 'Mother', open: 113, high: 114, low: 100.5, close: 101.5, highlight: true },
      { label: 'Inside', open: 104, high: 109.2, low: 103.5, close: 108.5, highlight: true },
      { label: 'Confirm', open: 108.5, high: 116.5, low: 107.5, close: 115.5 },
      { label: 'Follow', open: 115.5, high: 120.5, low: 114.5, close: 119.5 },
    ],
    levelLine: { price: 113, color: '#0F766E', startIdx: 2, label: 'Confirm Open' },
  },
  'three-inside-down': {
    setupRange: [2, 3],
    direction: 'bearish',
    candles: [
      { label: 'Bar 1', open: 98, high: 103.5, low: 97, close: 102.5 },
      { label: 'Bar 2', open: 102.5, high: 108.5, low: 101.5, close: 107.5 },
      { label: 'Mother', open: 107, high: 119.5, low: 106, close: 118.5, highlight: true },
      { label: 'Inside', open: 116, high: 116.5, low: 110.8, close: 111.5, highlight: true },
      { label: 'Confirm', open: 111.5, high: 112.5, low: 103.5, close: 104.5 },
      { label: 'Follow', open: 104.5, high: 105.5, low: 99.5, close: 100.5 },
    ],
    levelLine: { price: 107, color: '#B42318', startIdx: 2, label: 'Confirm Open' },
  },
  'tri-star': {
    setupRange: [2, 4],
    direction: 'indecision',
    candles: [
      { label: 'Bar 1', open: 98, high: 103, low: 97, close: 102 },
      { label: 'Bar 2', open: 102, high: 108, low: 101, close: 107 },
      { label: 'Doji 1', open: 109.5, high: 113, low: 106, close: 109.6, highlight: true },
      { label: 'Doji 2', open: 116.2, high: 120.5, low: 112, close: 116.1, highlight: true },
      { label: 'Doji 3', open: 109.2, high: 112.5, low: 105.5, close: 109.1, highlight: true },
      { label: 'Drop', open: 108, high: 109, low: 101, close: 102 },
      { label: 'Follow', open: 102, high: 103.5, low: 97.5, close: 98.5 },
    ],
    levelLine: { price: 120.5, color: '#475569', startIdx: 2, label: 'Exhaustion High' },
    levelLine2: { price: 105.5, color: '#B42318', startIdx: 2, label: 'Break Below' },
  },
  'breakout-trend': {
    setupRange: [2, 3],
    direction: 'bullish',
    candles: [
      { label: 'Swing 1', open: 99, high: 106, low: 98, close: 105 },
      { label: 'Pullback', open: 105, high: 105.8, low: 101.2, close: 102 },
      { label: 'Test', open: 102, high: 109.2, low: 101.5, close: 108.4, highlight: true },
      { label: 'Retest', open: 108.4, high: 109.4, low: 104.2, close: 105.4, highlight: true },
      { label: 'Breakout', open: 105.8, high: 115.5, low: 105.2, close: 114.6 },
      { label: 'Hold', open: 114.6, high: 118.5, low: 112.5, close: 117.8 },
      { label: 'Follow', open: 117.8, high: 122, low: 116.5, close: 121 },
    ],
    levelLine: { price: 109.4, color: '#0F766E', startIdx: 0, label: 'Resistance' },
    levelLine2: { price: 101.2, color: '#475569', startIdx: 0, label: 'Support' },
  },
};

export function CandlestickPatternSvg({
  kind,
  interactive = true,
  stepStates,
  showPhaseBar = true,
}: {
  kind: SvgPatternKind;
  interactive?: boolean;
  /** Optional 3-element array mapped directly to roadmap step checkboxes: [setup, contextLevel, outcome] */
  stepStates?: boolean[];
  showPhaseBar?: boolean;
}) {
  const spec = PATTERN_SERIES[kind];
  const data = spec.candles;
  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  // When stepStates is omitted (e.g. PatternsView thumbnails), show the complete diagram
  const isPhaseControlled = Array.isArray(stepStates) && stepStates.length > 0;
  const step1Done = isPhaseControlled ? Boolean(stepStates[0]) : true;
  const step2Done = isPhaseControlled ? Boolean(stepStates[1]) : true;
  const step3Done = isPhaseControlled ? Boolean(stepStates[2]) : true;
  const checkedCount = isPhaseControlled
    ? [step1Done, step2Done, step3Done].filter(Boolean).length
    : 3;

  const [setupStart, setupEnd] = spec.setupRange;
  const accentColor =
    spec.direction === 'bullish'
      ? '#0F766E'
      : spec.direction === 'bearish'
        ? '#B42318'
        : '#334155';

  // Phase status label strictly matches the exact combination of checked steps
  let phaseLabel = 'BEFORE & AFTER';
  let statusText = '';
  if (isPhaseControlled) {
    if (checkedCount === 0) {
      phaseLabel = 'SETUP VIEW';
      statusText = 'Awaiting checks';
    } else if (step1Done && !step2Done && !step3Done) {
      phaseLabel = 'STEP 1: SETUP';
      statusText = 'Pattern isolated';
    } else if (!step1Done && step2Done && !step3Done) {
      phaseLabel = 'STEP 2: CONTEXT';
      statusText = 'Key level marked';
    } else if (!step1Done && !step2Done && step3Done) {
      phaseLabel = 'STEP 3: AFTER';
      statusText = 'Outcome revealed';
    } else if (step1Done && step2Done && !step3Done) {
      phaseLabel = 'SETUP + CONTEXT';
      statusText = 'Awaiting close';
    } else if (step1Done && !step2Done && step3Done) {
      phaseLabel = 'SETUP → AFTER';
      statusText = 'Level unchecked';
    } else if (!step1Done && step2Done && step3Done) {
      phaseLabel = 'CONTEXT → AFTER';
      statusText = 'Setup unchecked';
    } else {
      phaseLabel = 'BEFORE & AFTER';
      statusText = 'Complete';
    }
  }

  const setupClose = data[setupEnd].close;
  const lastClose = data[data.length - 1].close;
  const movePct = ((lastClose - setupClose) / Math.max(setupClose, 1)) * 100;
  const formattedDelta = `${movePct >= 0 ? '+' : ''}${movePct.toFixed(1)}%`;

  const width = 420;
  const height = 248;
  const padX = 24;
  const topY = showPhaseBar ? 42 : 24;
  const botY = height - 34;
  const chartH = botY - topY;
  const allHigh = Math.max(...data.map((d) => d.high));
  const allLow = Math.min(...data.map((d) => d.low));
  const range = Math.max(allHigh - allLow, 1);

  const toY = (val: number) => topY + ((allHigh - val) / range) * chartH;
  const slotW = (width - padX * 2) / data.length;
  const bodyW = Math.min(slotW * 0.5, 22);

  const active = activeIdx !== null ? data[activeIdx] : null;
  const activeIsLockedFuture = activeIdx !== null && activeIdx > setupEnd && !step3Done;

  // X boundaries for BEFORE / SETUP / AFTER brackets
  const beforeEndX = padX + setupStart * slotW;
  const setupStartX = padX + setupStart * slotW + 2;
  const setupEndX = padX + (setupEnd + 1) * slotW - 2;
  const hasBefore = setupStart > 0;
  const hasAfter = setupEnd < data.length - 1;

  return (
    <div className="relative w-full h-full bg-[#F8FAFC] flex flex-col justify-between">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-full block"
        role="img"
        aria-label={`${kind.replace(/-/g, ' ')} chart showing ${phaseLabel.toLowerCase()}`}
      >
        {/* Top phase status strip */}
        {showPhaseBar && (
          <g>
            <rect x="0" y="0" width={width} height="24" fill="#FFFFFF" />
            <line x1="0" x2={width} y1="24" y2="24" stroke="#E5E7EB" strokeWidth="1" />
            <circle cx="16" cy="12" r="3.5" fill={checkedCount === 3 ? '#0F766E' : accentColor} />
            <text
              x="26"
              y="15.5"
              fill="#111827"
              fontSize="9.5"
              fontWeight="700"
              fontFamily="Plus Jakarta Sans, sans-serif"
              letterSpacing="0.04em"
            >
              {phaseLabel}
            </text>
            <text
              x={width - 14}
              y="15.5"
              textAnchor="end"
              fill={step3Done ? (movePct >= 0 ? '#0F766E' : '#B42318') : '#64748B'}
              fontSize="9.5"
              fontWeight="600"
              fontFamily="JetBrains Mono, monospace"
            >
              {step3Done ? `After ${formattedDelta}` : statusText || 'Full view'}
            </text>
          </g>
        )}

        {/* Phase bracket labels above plot */}
        {showPhaseBar && hasBefore && (
          <g>
            <line
              x1={padX + 2}
              x2={beforeEndX - 4}
              y1={35}
              y2={35}
              stroke="#CBD5E1"
              strokeWidth="1.2"
            />
            <text
              x={(padX + beforeEndX) / 2}
              y={32}
              textAnchor="middle"
              fill="#64748B"
              fontSize="8"
              fontWeight="600"
              fontFamily="JetBrains Mono, monospace"
            >
              BEFORE
            </text>
          </g>
        )}

        {showPhaseBar && (
          <g>
            <line
              x1={setupStartX}
              x2={setupEndX}
              y1={35}
              y2={35}
              stroke={step1Done ? accentColor : '#94A3B8'}
              strokeWidth={step1Done ? '2' : '1.2'}
            />
            <text
              x={(setupStartX + setupEndX) / 2}
              y={32}
              textAnchor="middle"
              fill={step1Done ? accentColor : '#475569'}
              fontSize="8"
              fontWeight="700"
              fontFamily="JetBrains Mono, monospace"
            >
              SETUP
            </text>
          </g>
        )}

        {showPhaseBar && hasAfter && (
          <g>
            <line
              x1={setupEndX + 6}
              x2={width - padX - 2}
              y1={35}
              y2={35}
              stroke={step3Done ? accentColor : '#CBD5E1'}
              strokeWidth={step3Done ? '1.8' : '1.2'}
              strokeDasharray={step3Done ? undefined : '3 3'}
            />
            <text
              x={(setupEndX + 6 + width - padX) / 2}
              y={32}
              textAnchor="middle"
              fill={step3Done ? accentColor : '#94A3B8'}
              fontSize="8"
              fontWeight="600"
              fontFamily="JetBrains Mono, monospace"
            >
              {step3Done ? 'AFTER' : 'LOCKED'}
            </text>
          </g>
        )}

        {/* Horizontal subtle grid lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((t) => {
          const y = topY + t * chartH;
          return (
            <line
              key={t}
              x1={padX}
              x2={width - padX}
              y1={y}
              y2={y}
              stroke="#E5E7EB"
              strokeWidth="1"
            />
          );
        })}

        {/* Setup focus zone band */}
        <rect
          x={setupStartX}
          y={topY - 2}
          width={Math.max(setupEndX - setupStartX, 10)}
          height={chartH + 4}
          fill={accentColor}
          opacity={step1Done ? '0.09' : '0.035'}
          stroke={step1Done ? accentColor : 'none'}
          strokeOpacity={step1Done ? '0.45' : '0'}
          strokeWidth={step1Done ? '1.2' : '0'}
          strokeDasharray={step1Done ? '4 3' : undefined}
          rx="5"
        />

        {/* Divider showing future bars awaiting confirmation when Step 3 is unchecked */}
        {hasAfter && !step3Done && (
          <g>
            <rect
              x={setupEndX + 4}
              y={topY - 2}
              width={Math.max(width - padX - (setupEndX + 4), 10)}
              height={chartH + 4}
              fill="#F1F5F9"
              opacity="0.58"
              rx="4"
            />
            <line
              x1={setupEndX + 4}
              x2={setupEndX + 4}
              y1={topY - 2}
              y2={botY + 2}
              stroke="#94A3B8"
              strokeWidth="1.2"
              strokeDasharray="3 3"
            />
          </g>
        )}

        {/* Context / key level lines (activated clearly by Step 2) */}
        {step2Done && spec.levelLine && (
          <g>
            <line
              x1={padX + slotW * (spec.levelLine.startIdx ?? 0)}
              x2={width - padX}
              y1={toY(spec.levelLine.price)}
              y2={toY(spec.levelLine.price)}
              stroke={spec.levelLine.color}
              strokeWidth="1.6"
              strokeDasharray="5 3"
            />
            <rect
              x={width - padX - 72}
              y={Math.min(Math.max(toY(spec.levelLine.price) - 14, topY), botY - 14)}
              width="72"
              height="13"
              rx="3"
              fill={spec.levelLine.color}
            />
            <text
              x={width - padX - 36}
              y={Math.min(Math.max(toY(spec.levelLine.price) - 4.5, topY + 9.5), botY - 4.5)}
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="7.5"
              fontWeight="600"
              fontFamily="JetBrains Mono, monospace"
            >
              {spec.levelLine.label}
            </text>
          </g>
        )}

        {step2Done && spec.levelLine2 && (
          <g>
            <line
              x1={padX + slotW * (spec.levelLine2.startIdx ?? 0)}
              x2={width - padX}
              y1={toY(spec.levelLine2.price)}
              y2={toY(spec.levelLine2.price)}
              stroke={spec.levelLine2.color}
              strokeWidth="1.3"
              strokeDasharray="3 3"
            />
            <rect
              x={padX + 2}
              y={Math.min(Math.max(toY(spec.levelLine2.price) - 14, topY), botY - 14)}
              width="66"
              height="13"
              rx="3"
              fill="#FFFFFF"
              stroke={spec.levelLine2.color}
              strokeWidth="0.9"
            />
            <text
              x={padX + 35}
              y={Math.min(Math.max(toY(spec.levelLine2.price) - 4.5, topY + 9.5), botY - 4.5)}
              textAnchor="middle"
              fill={spec.levelLine2.color}
              fontSize="7.2"
              fontWeight="600"
              fontFamily="JetBrains Mono, monospace"
            >
              {spec.levelLine2.label}
            </text>
          </g>
        )}

        {/* Candlesticks */}
        {data.map((d, i) => {
          const cx = padX + i * slotW + slotW / 2;
          const isFuture = i > setupEnd;
          const isLocked = isFuture && !step3Done;
          const isSetupCandle = i >= setupStart && i <= setupEnd;
          const isDoji = Math.abs(d.close - d.open) < 0.25;
          const bullish = d.close >= d.open;
          const color = isDoji ? '#334155' : bullish ? '#0F766E' : '#B42318';
          const yHigh = toY(d.high);
          const yLow = toY(d.low);
          const yTop = toY(Math.max(d.open, d.close));
          const yBot = toY(Math.min(d.open, d.close));
          const bodyH = isDoji ? 2.6 : Math.max(yBot - yTop, 3.5);
          const isSelected = activeIdx === i;

          return (
            <g
              key={d.label}
              className={interactive ? 'cursor-pointer' : undefined}
              onMouseEnter={() => interactive && setActiveIdx(i)}
              onMouseLeave={() => interactive && setActiveIdx(null)}
              onClick={() => interactive && setActiveIdx(isSelected ? null : i)}
              opacity={isLocked ? 0.18 : 1}
            >
              {isSelected && !isLocked && (
                <line
                  x1={cx}
                  x2={cx}
                  y1={topY - 2}
                  y2={botY + 2}
                  stroke="#94A3B8"
                  strokeWidth="1"
                  strokeDasharray="2 2"
                />
              )}

              <line
                x1={cx}
                x2={cx}
                y1={yHigh}
                y2={yLow}
                stroke={isLocked ? '#64748B' : color}
                strokeWidth={isSetupCandle && step1Done ? '2.4' : '1.9'}
                strokeDasharray={isLocked ? '2 2' : undefined}
              />
              <rect
                x={cx - bodyW / 2}
                y={isDoji ? yTop - 1 : yTop}
                width={bodyW}
                height={bodyH}
                fill={isLocked ? 'none' : color}
                stroke={isLocked ? '#64748B' : isSetupCandle && step1Done ? '#111827' : 'none'}
                strokeWidth={isLocked ? '1.1' : isSetupCandle && step1Done ? '1.2' : '0'}
                strokeDasharray={isLocked ? '2 2' : undefined}
                rx="1.5"
              />

              {/* Highlight first after-candle confirmation marker when Step 3 is revealed */}
              {step3Done && i === setupEnd + 1 && (
                <text
                  x={cx}
                  y={Math.max(yHigh - 6, topY + 6)}
                  textAnchor="middle"
                  fill={color}
                  fontSize="9"
                  fontWeight="700"
                >
                  {bullish ? '▲' : '▼'}
                </text>
              )}
            </g>
          );
        })}

        {/* Bottom hint inside locked region */}
        {hasAfter && !step3Done && showPhaseBar && (
          <text
            x={(setupEndX + 4 + width - padX) / 2}
            y={topY + chartH / 2 + 2}
            textAnchor="middle"
            fill="#475569"
            fontSize="8.5"
            fontWeight="600"
            fontFamily="DM Sans, sans-serif"
          >
            Check step 3
          </text>
        )}

        {/* Bottom OHLC status readout */}
        <line x1="0" x2={width} y1={height - 24} y2={height - 24} stroke="#E5E7EB" strokeWidth="1" />
        <text
          x={14}
          y={height - 9}
          fill="#475569"
          fontSize="9.5"
          fontFamily="JetBrains Mono, monospace"
        >
          {active
            ? activeIsLockedFuture
              ? `${active.label} locked · check step 3 to reveal after-close`
              : `${active.label}  O ${active.open.toFixed(1)}  H ${active.high.toFixed(1)}  L ${active.low.toFixed(1)}  C ${active.close.toFixed(1)}`
            : isPhaseControlled
              ? step3Done
                ? `Complete breakdown · ${data[setupStart].label}→${data[data.length - 1].label} (${formattedDelta})`
                : step2Done
                  ? 'Level active · tap candle for OHLC'
                  : 'Tap or hover any candle to inspect OHLC'
              : 'Tap or hover any candle to inspect OHLC'}
        </text>
      </svg>
    </div>
  );
}

export function RoadmapSvgPreview({
  kind,
  stepStates,
}: {
  kind: 'anatomy' | 'risk' | 'sip';
  stepStates?: boolean[];
}) {
  const isPhaseControlled = Array.isArray(stepStates) && stepStates.length > 0;
  const s = (idx: number) => (isPhaseControlled ? Boolean(stepStates[idx]) : true);

  if (kind === 'sip') {
    const doneCount = isPhaseControlled ? stepStates.filter(Boolean).length : 5;
    const allBars = [
      { label: 'Yr 2', invested: 24, total: 27, stepIdx: 0 },
      { label: 'Yr 4', invested: 48, total: 59, stepIdx: 1 },
      { label: 'Yr 6', invested: 72, total: 97, stepIdx: 2 },
      { label: 'Yr 8', invested: 96, total: 144, stepIdx: 3 },
      { label: 'Yr 10', invested: 120, total: 201, stepIdx: 4 },
    ];
    const maxVal = 225;
    const phaseText =
      doneCount === 0
        ? 'SETUP: HORIZON START'
        : doneCount < 5
          ? `PHASE ${doneCount}/5 ACTIVE`
          : 'BEFORE & AFTER (10 YR)';

    return (
      <div className="w-full h-full bg-[#F8FAFC] flex items-center justify-center p-3">
        <svg
          viewBox="0 0 380 218"
          className="w-full h-full"
          role="img"
          aria-label={`SIP compounding preview showing ${doneCount} of 5 steps completed`}
        >
          <rect x="14" y="10" width="352" height="198" rx="10" fill="#FFFFFF" stroke="#E5E7EB" />
          <text
            x="28"
            y="32"
            fill="#111827"
            fontSize="10.5"
            fontWeight="700"
            fontFamily="Plus Jakarta Sans, sans-serif"
          >
            {phaseText}
          </text>
          <text
            x="28"
            y="47"
            fill="#5B6472"
            fontSize="9"
            fontFamily="JetBrains Mono, monospace"
          >
            {doneCount === 5
              ? '120 invested -> 201 est. value (10% eff. p.a.)'
              : `Check steps to unlock growth (${doneCount}/5)`}
          </text>
          {allBars.map((b, i) => {
            const unlocked = s(b.stepIdx);
            const x = 38 + i * 62;
            const totalH = (b.total / maxVal) * 108;
            const invH = (b.invested / maxVal) * 108;
            const baseY = 172;
            return (
              <g key={b.label} opacity={unlocked ? 1 : 0.2}>
                <rect
                  x={x}
                  y={baseY - totalH}
                  width="36"
                  height={totalH}
                  fill={unlocked ? '#0F766E' : '#CBD5E1'}
                  rx="4"
                />
                <rect
                  x={x}
                  y={baseY - invH}
                  width="36"
                  height={invH}
                  fill={unlocked ? '#CBD5E1' : '#E2E8F0'}
                  rx="3"
                />
                {unlocked && (
                  <text
                    x={x + 18}
                    y={baseY - totalH - 5}
                    textAnchor="middle"
                    fill="#0F766E"
                    fontSize="8.5"
                    fontWeight="600"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {b.total}
                  </text>
                )}
                <text
                  x={x + 18}
                  y={baseY + 15}
                  textAnchor="middle"
                  fill={unlocked ? '#111827' : '#94A3B8'}
                  fontSize="9.5"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {b.label}
                </text>
              </g>
            );
          })}
          <rect x="242" y="25" width="9" height="9" fill="#CBD5E1" rx="2" />
          <text x="255" y="33" fill="#5B6472" fontSize="8.5" fontFamily="DM Sans, sans-serif">
            Invested
          </text>
          <rect x="302" y="25" width="9" height="9" fill="#0F766E" rx="2" />
          <text x="315" y="33" fill="#5B6472" fontSize="8.5" fontFamily="DM Sans, sans-serif">
            Growth
          </text>
        </svg>
      </div>
    );
  }

  if (kind === 'risk') {
    const capRisk = s(0);
    const rrTarget = s(1);
    const dailyStop = s(2);
    const doneCount = [capRisk, rrTarget, dailyStop].filter(Boolean).length;

    return (
      <div className="w-full h-full bg-[#F8FAFC] flex items-center justify-center p-3">
        <svg
          viewBox="0 0 380 218"
          className="w-full h-full"
          role="img"
          aria-label="Reward to risk ratio visual synchronized to checklist steps"
        >
          <rect x="16" y="12" width="348" height="194" rx="10" fill="#FFFFFF" stroke="#E5E7EB" />
          <text
            x="30"
            y="32"
            fill="#111827"
            fontSize="10"
            fontWeight="700"
            fontFamily="Plus Jakarta Sans, sans-serif"
          >
            {doneCount === 3
              ? 'BEFORE & AFTER: FULL 2R PLAYBOOK'
              : doneCount === 0
                ? 'SETUP: UNPROTECTED ENTRY'
                : `RISK PLAN (${doneCount}/3 LAYERS)`}
          </text>

          <line x1="36" y1="128" x2="344" y2="128" stroke="#111827" strokeWidth="1.5" strokeDasharray="5 4" />
          <text x="38" y="121" fill="#111827" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
            Entry 100.00
          </text>

          {/* Reward zone (Step 2) */}
          <g opacity={rrTarget ? 1 : 0.16}>
            <rect x="148" y="46" width="166" height="82" fill="#0F766E" opacity="0.14" rx="4" />
            <line x1="148" y1="46" x2="314" y2="46" stroke="#0F766E" strokeWidth="2" />
            <text
              x="158"
              y="66"
              fill="#0F766E"
              fontSize="10.5"
              fontWeight="600"
              fontFamily="Plus Jakarta Sans, sans-serif"
            >
              Target +2R (+$200)
            </text>
            <text x="158" y="82" fill="#115E59" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
              106.00
            </text>
          </g>

          {/* Stop risk zone (Step 1) */}
          <g opacity={capRisk ? 1 : 0.16}>
            <rect x="148" y="128" width="166" height="44" fill="#B42318" opacity="0.14" rx="4" />
            <line x1="148" y1="172" x2="314" y2="172" stroke="#B42318" strokeWidth="2" />
            <text
              x="158"
              y="153"
              fill="#B42318"
              fontSize="10.5"
              fontWeight="600"
              fontFamily="Plus Jakarta Sans, sans-serif"
            >
              Stop -1R (-$100)
            </text>
            <text x="272" y="153" fill="#B42318" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
              97.00
            </text>
          </g>

          {/* Daily max loss guardrail (Step 3) */}
          {dailyStop && (
            <g>
              <rect x="30" y="182" width="320" height="16" rx="4" fill="#ECFDF5" />
              <text
                x="190"
                y="193"
                textAnchor="middle"
                fill="#0F766E"
                fontSize="8.5"
                fontWeight="600"
                fontFamily="JetBrains Mono, monospace"
              >
                Daily guardrail active: stop after 2R loss (-2%)
              </text>
            </g>
          )}

          {/* Setup candles */}
          <line x1="72" y1="140" x2="72" y2="164" stroke="#B42318" strokeWidth="2" />
          <rect x="66" y="144" width="12" height="14" fill="#B42318" rx="1.5" />
          <line x1="98" y1="128" x2="98" y2="158" stroke="#0F766E" strokeWidth="2" />
          <rect x="92" y="132" width="12" height="20" fill="#0F766E" rx="1.5" />
          <line x1="124" y1="108" x2="124" y2="138" stroke="#0F766E" strokeWidth="2" />
          <rect x="118" y="114" width="12" height="18" fill="#0F766E" rx="1.5" />
        </svg>
      </div>
    );
  }

  // Anatomy & Order Types (Stage 1)
  const marketPicked = s(0);
  const limitOrders = s(1);
  const stopAttached = s(2);
  const doneCount = [marketPicked, limitOrders, stopAttached].filter(Boolean).length;

  return (
    <div className="w-full h-full bg-[#F8FAFC] flex items-center justify-center p-3">
      <svg
        viewBox="0 0 380 218"
        className="w-full h-full"
        role="img"
        aria-label="Bullish and bearish candlestick OHLC anatomy with order overlays"
      >
        <rect x="16" y="12" width="348" height="194" rx="10" fill="#FFFFFF" stroke="#E5E7EB" />
        <text
          x="30"
          y="32"
          fill="#111827"
          fontSize="10"
          fontWeight="700"
          fontFamily="Plus Jakarta Sans, sans-serif"
        >
          {doneCount === 3
            ? 'COMPLETE: ANATOMY + ORDERS + STOP'
            : doneCount === 0
              ? 'SETUP: CANDLESTICK ANATOMY'
              : `FOUNDATIONS (${doneCount}/3 LAYERS)`}
        </text>

        <g opacity={marketPicked ? 1 : 0.72}>
          <line x1="115" y1="48" x2="115" y2="164" stroke="#0F766E" strokeWidth="3" />
          <rect x="96" y="76" width="38" height="58" fill="#0F766E" rx="3" />
          <text
            x="115"
            y="182"
            textAnchor="middle"
            fill="#0F766E"
            fontSize="10.5"
            fontWeight="600"
            fontFamily="Plus Jakarta Sans, sans-serif"
          >
            Bullish
          </text>
          <text x="54" y="53" fill="#5B6472" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
            High
          </text>
          <text x="48" y="80" fill="#111827" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
            Close
          </text>
          <text x="52" y="136" fill="#111827" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
            Open
          </text>
          <text x="57" y="167" fill="#5B6472" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
            Low
          </text>
          <line x1="82" y1="50" x2="110" y2="50" stroke="#CBD5E1" strokeWidth="1" />
          <line x1="82" y1="77" x2="94" y2="77" stroke="#CBD5E1" strokeWidth="1" />
          <line x1="82" y1="133" x2="94" y2="133" stroke="#CBD5E1" strokeWidth="1" />
          <line x1="82" y1="164" x2="110" y2="164" stroke="#CBD5E1" strokeWidth="1" />
        </g>

        <line x1="258" y1="48" x2="258" y2="164" stroke="#B42318" strokeWidth="3" />
        <rect x="239" y="76" width="38" height="58" fill="#B42318" rx="3" />
        <text
          x="258"
          y="182"
          textAnchor="middle"
          fill="#B42318"
          fontSize="10.5"
          fontWeight="600"
          fontFamily="Plus Jakarta Sans, sans-serif"
        >
          Bearish
        </text>
        <text x="288" y="53" fill="#5B6472" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
          Upper wick
        </text>
        <text x="288" y="80" fill="#111827" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
          Open
        </text>
        <text x="288" y="136" fill="#111827" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
          Close
        </text>
        <text x="288" y="167" fill="#5B6472" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
          Lower wick
        </text>

        {/* Limit order overlay (Step 2) */}
        {limitOrders && (
          <g>
            <line
              x1="34"
              x2="210"
              y1="133"
              y2="133"
              stroke="#0F766E"
              strokeWidth="1.5"
              strokeDasharray="4 3"
            />
            <rect x="144" y="121" width="66" height="13" rx="3" fill="#0F766E" />
            <text
              x="177"
              y="130.5"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="7.5"
              fontWeight="600"
              fontFamily="JetBrains Mono, monospace"
            >
              Limit Entry
            </text>
          </g>
        )}

        {/* Stop-loss overlay (Step 3) */}
        {stopAttached && (
          <g>
            <line
              x1="34"
              x2="344"
              y1="164"
              y2="164"
              stroke="#B42318"
              strokeWidth="1.5"
              strokeDasharray="4 3"
            />
            <rect x="144" y="152" width="66" height="13" rx="3" fill="#B42318" />
            <text
              x="177"
              y="161.5"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="7.5"
              fontWeight="600"
              fontFamily="JetBrains Mono, monospace"
            >
              Stop-Loss
            </text>
          </g>
        )}
      </svg>
    </div>
  );
}
