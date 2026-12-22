import { describe, expect, it } from 'bun:test';
import { conclude } from '#lib/features/evidence/verdict.ts';

const input = (summary: object = {}, anchors: object[] = [{ batchIntact: true, onChain: null }]) =>
	({ summary: { intact: 3, altered: 0, pending: 0, batches: anchors.length, batchesOnChain: anchors.filter((a) => (a as { onChain: boolean }).onChain).length, ...summary }, anchors }) as never;

describe('evidence conclusion', () => {
	it('never claims more than the proofs allow', () => {
		expect(conclude(input())).toBe('unsealed');
		expect(conclude(input({}, [{ batchIntact: true, onChain: true }]))).toBe('sealed');
		expect(conclude(input({}, [{ batchIntact: true, onChain: true }, { batchIntact: true, onChain: null }]))).toBe('partly');
		expect(conclude(input({ intact: 0, pending: 2 }, []))).toBe('empty');
	});
	it('reports any alteration first', () => {
		expect(conclude(input({ altered: 1 }, [{ batchIntact: true, onChain: true }]))).toBe('altered');
		expect(conclude(input({}, [{ batchIntact: false, onChain: true }]))).toBe('altered');
		expect(conclude(input({}, [{ batchIntact: true, onChain: false }]))).toBe('altered');
	});
});
