import React, { useState } from 'react';
import type { PrintItem, Recipe } from '../types';

interface PrintSetupDialogProps {
    recipes: Recipe[];
    onConfirm: (items: PrintItem[]) => void;
    onCancel: () => void;
}

const DEFAULT_GUESTS = 4;

const toItem = (recipe: Recipe): PrintItem => ({
    recipe,
    guests: recipe.people > 0 ? recipe.people : DEFAULT_GUESTS,
    subitems: (recipe.subrecipes ?? []).map(toItem),
});

const move = <T,>(list: T[], index: number, delta: number): T[] => {
    const target = index + delta;
    if (target < 0 || target >= list.length) return list;
    const next = [...list];
    [next[index], next[target]] = [next[target], next[index]];
    return next;
};

const setGuestsDeep = (items: PrintItem[], guests: number): PrintItem[] =>
    items.map(item => ({ ...item, guests, subitems: setGuestsDeep(item.subitems, guests) }));

interface RowListProps {
    items: PrintItem[];
    depth: number;
    onChange: (items: PrintItem[]) => void;
}

const RowList: React.FC<RowListProps> = ({ items, depth, onChange }) => (
    <>
        {items.map((item, index) => {
            const update = (patch: Partial<PrintItem>) =>
                onChange(items.map((it, i) => (i === index ? { ...it, ...patch } : it)));
            return (
                <React.Fragment key={item.recipe.id}>
                    <div className="print-setup-row" style={{ paddingLeft: `${depth * 1.5}rem` }}>
                        <span className="print-setup-name">{depth > 0 ? '» ' : ''}{item.recipe.name}</span>
                        <input
                            type="number"
                            min={1}
                            value={item.guests}
                            title="Number of people"
                            onChange={(e) => update({ guests: parseInt(e.target.value) || 0 })}
                        />
                        <button type="button" title="Move up" disabled={index === 0}
                                onClick={() => onChange(move(items, index, -1))}>
                            <i className="fas fa-arrow-up"></i>
                        </button>
                        <button type="button" title="Move down" disabled={index === items.length - 1}
                                onClick={() => onChange(move(items, index, 1))}>
                            <i className="fas fa-arrow-down"></i>
                        </button>
                    </div>
                    <RowList items={item.subitems} depth={depth + 1} onChange={(subitems) => update({ subitems })} />
                </React.Fragment>
            );
        })}
    </>
);

const hasInvalidGuests = (items: PrintItem[]): boolean =>
    items.some(item => item.guests <= 0 || hasInvalidGuests(item.subitems));

const PrintSetupDialog: React.FC<PrintSetupDialogProps> = ({ recipes, onConfirm, onCancel }) => {
    const [items, setItems] = useState<PrintItem[]>(() => recipes.map(toItem));
    const [allGuests, setAllGuests] = useState(DEFAULT_GUESTS);

    return (
        <div className="prompt-dialog">
            <div className="prompt-dialog-content print-setup">
                <h3>Print layout</h3>
                <div className="print-setup-row">
                    <span className="print-setup-name">Set people for all:</span>
                    <input type="number" min={1} value={allGuests}
                           onChange={(e) => setAllGuests(parseInt(e.target.value) || 0)} />
                    <button type="button" disabled={allGuests <= 0}
                            onClick={() => setItems(setGuestsDeep(items, allGuests))}>
                        Apply
                    </button>
                </div>
                <RowList items={items} depth={0} onChange={setItems} />
                <div className="print-setup-actions">
                    <button type="button" disabled={hasInvalidGuests(items)} onClick={() => onConfirm(items)}>
                        Print
                    </button>
                    <button type="button" onClick={onCancel}>Cancel</button>
                </div>
            </div>
        </div>
    );
};

export default PrintSetupDialog;
