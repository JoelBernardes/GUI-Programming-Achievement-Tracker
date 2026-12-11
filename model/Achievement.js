export class Achievement {
    /**
     * @param {string} id
     * @param {string} name
     * @param {string} description
     * @param {number} [currentProgress=0]
     * @param {number | null} [requiredProgress=null]
     * @param {boolean} [isComplete=false]
     * @param {boolean} [isCustom=false]
     */
    constructor(
        id,
        name,
        description,
        currentProgress = 0,
        requiredProgress = null,
        isComplete = false,
        isCustom = false
    ) {
        this.id = id;
        this.name = name;
        this.description = description;

        this.currentProgress = currentProgress;
        this.requiredProgress = requiredProgress;

        this.isComplete = isComplete;
        this.isCustom = Boolean(isCustom);
    }

    toJSON() {
        return {
            id: this.id,
            name: this.name,
            description: this.description,
            currentProgress: this.currentProgress,
            requiredProgress: this.requiredProgress,
            isComplete: this.isComplete,
            isCustom: this.isCustom,
        };
    }

    hasProgression() {
        return this.requiredProgress !== null;
    }

    getProgressPercentage() {
        if (!this.hasProgression() || this.requiredProgress <= 0) {
            return null;
        }
        else {
            if ((this.currentProgress / this.requiredProgress) * 100 === 100) {
                this.isComplete = true;
                return this.checkCompletion();
            }
            return (this.currentProgress / this.requiredProgress) * 100;
        }
    }

    checkCompletion() {
        return this.isComplete
    }
}
