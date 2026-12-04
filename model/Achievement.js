export class Achievement {
    constructor(id, name, description, currentProgress = 0, requiredProgress = null, isComplete = false) {
        this.id = id;
        this.name = name;
        this.description = description;

        this.currentProgress = currentProgress;
        this.requiredProgress = requiredProgress;

        this.isComplete = isComplete;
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
