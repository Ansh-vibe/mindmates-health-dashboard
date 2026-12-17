import { render,screen } from '@testing-library/react';
import { describe,expect,it } from 'vitest';
import { TrendChart } from '@/components/chrome';
import { firstName,statusLabel } from '@/lib/types';
describe('status labels match reference',()=>{
 it('maps statuses',()=>{expect(statusLabel.RESOLVED).toBe('Successful');expect(statusLabel.ONGOING).toBe('Ongoing');expect(statusLabel.PENDING).toBe('Pending');});
 it('first name',()=>expect(firstName('Anekant Kumar')).toBe('Anekant'));
});
describe('TrendChart',()=>{
 it('asks for more data with <2 points',()=>{render(<TrendChart points={[{date:'2026-12-16',score:70}]}/>);expect(screen.getByText(/at least two/i)).toBeTruthy();});
 it('renders svg with 2+ points',()=>{const {container}=render(<TrendChart points={[{date:'a',score:40},{date:'b',score:80}]}/>);expect(container.querySelector('svg')).toBeTruthy();expect(container.querySelectorAll('circle').length).toBe(2);});
});
