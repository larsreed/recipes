import { useState } from 'react';
import RecipeForm from './RecipeForm';

// @ts-expect-error("dont know what to do with this")
const RecipeModal = ({ recipe, onCancel, onRecipeSaved }) => {
    const [navigated, setNavigated] = useState<{ recipe: unknown; base: unknown } | null>(null);
    // Ignore a navigated recipe if the modal was opened for a different recipe since
    const current = navigated && navigated.base === recipe ? navigated.recipe : recipe;
    return (
        <div className="modal">
            <div className="modal-content">
                <span className="close" onClick={onCancel}>&times;</span>
                <RecipeForm
                    recipe={current}
                    onOpenRecipe={(r) => setNavigated({ recipe: r, base: recipe })}
                    onCancel={onCancel}
                    onRecipeSaved={onRecipeSaved}
                />
            </div>
        </div>
    );
};

export default RecipeModal;
