// Copyright 2026 The Oppia Authors. All Rights Reserved.
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//      http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS-IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.

/**
 * @fileoverview Utility functions for the Collection Editor page.
 */

import {expect, Page} from '@playwright/test';
import {BaseUser} from '../common/playwright-utils';
import {showMessage} from '../common/show-message';

const createActivityButton = 'button.e2e-test-create-activity';
const createCollectionButton = '.e2e-test-create-collection';

const collectionEditorCardsContainer =
  '.e2e-test-collection-editor-cards-container';
const addExplorationInput = '.e2e-test-add-exploration-input';
const addExplorationButton = '.e2e-test-add-exploration-button';
const saveDraftButton = '.e2e-test-save-draft-button';
const closeSaveModalButton = '.e2e-test-close-save-modal-button';
const saveModal = '.e2e-test-save-modal';
const commitMessageInput = '.e2e-test-commit-message-input';
const editorPublishButton = '.e2e-test-editor-publish-button';
const editorTitleInput = '.e2e-test-collection-editor-title-input';
const collectionEditorObjectiveInput =
  '.e2e-test-collection-editor-objective-input';
const categoryFilterDropdown = '.e2e-test-collection-editor-category-dropdown';
const saveChangesButton = '.e2e-test-collection-save-changes-button';
const saveInProgressLabel = '.e2e-test-save-in-progress-label';

const collectionEditorNode = '.collection-editor-node';
const collectionEditorNodeTitle = '.collection-editor-node-title';
const editorShiftLeft = '.e2e-test-editor-shift-left';
const editorShiftRight = '.e2e-test-editor-shift-right';
const editorDeleteNode = '.e2e-test-editor-delete-node';

export class CollectionEditor extends BaseUser {
  /**
   * Creates a new collection from the Creator Dashboard.
   */
  async createACollection(): Promise<void> {
    await this.page.locator(createActivityButton).click();
    await this.page.locator(createCollectionButton).click();

    await expect(this.page).toHaveURL(/collection_editor/);
    await expect(
      this.page.locator(collectionEditorCardsContainer)
    ).toBeVisible();

    showMessage('Created a new collection.');
  }

  /**
   * Adds an existing exploration to the collection by its ID.
   */
  async addExistingExploration(explorationId: string): Promise<void> {
    const nodes = this.page.locator(collectionEditorNode);
    const nodeCount = await nodes.count();

    await this.page.locator(addExplorationInput).fill(explorationId);

    const addButton = this.page.locator(addExplorationButton);
    await expect(addButton).toBeEnabled();
    await addButton.click();

    await expect(nodes).toHaveCount(nodeCount + 1);

    showMessage(`Added exploration ${explorationId} to the collection.`);
  }

  /**
   * Verifies that a node with the specified title is visible.
   */
  async expectNodeToBeVisible(nodeName: string): Promise<void> {
    await expect(
      this.page
        .locator(collectionEditorNodeTitle)
        .getByText(nodeName, {exact: true})
    ).toBeVisible();
  }

  /**
   * Verifies the complete order of the collection nodes.
   */
  async expectNodesInOrder(expectedOrder: string[]): Promise<void> {
    await expect(this.page.locator(collectionEditorNodeTitle)).toHaveText(
      expectedOrder
    );
  }

  /**
   * Verifies the visibility of a node's movement arrow.
   */
  private async expectCollectionArrowVisibility(
    index: number,
    direction: 'left' | 'right',
    shouldBeVisible: boolean
  ): Promise<void> {
    const node = this.page.locator(collectionEditorNode).nth(index);
    await expect(node).toBeVisible();

    const arrow = node.locator(
      direction === 'left' ? editorShiftLeft : editorShiftRight
    );

    if (shouldBeVisible) {
      await expect(arrow).toBeVisible();
    } else {
      await expect(arrow).toBeHidden();
    }
  }

  /**
   * Verifies the visibility of the Move Left arrow.
   */
  async expectMoveLeftArrow(
    index: number,
    shouldBeVisible: boolean
  ): Promise<void> {
    await this.expectCollectionArrowVisibility(index, 'left', shouldBeVisible);
  }

  /**
   * Verifies the visibility of the Move Right arrow.
   */
  async expectMoveRightArrow(
    index: number,
    shouldBeVisible: boolean
  ): Promise<void> {
    await this.expectCollectionArrowVisibility(index, 'right', shouldBeVisible);
  }

  /**
   * Verifies that the collection editor contains no nodes.
   */
  async expectCollectionEditorToBeEmpty(): Promise<void> {
    await expect(
      this.page.locator(collectionEditorCardsContainer)
    ).toBeVisible();

    await expect(this.page.locator(collectionEditorNode)).toHaveCount(0);
  }

  /**
   * Verifies that a node with the specified title is absent.
   */
  async expectNodeNotVisible(nodeName: string): Promise<void> {
    await expect(
      this.page
        .locator(collectionEditorNodeTitle)
        .getByText(nodeName, {exact: true})
    ).toHaveCount(0);
  }

  /**
   * Verifies that the user is on the collection editor page.
   */
  async expectToBeOnCollectionEditorPage(): Promise<void> {
    await expect(this.page).toHaveURL(/collection_editor/);
  }

  /**
   * Verifies that the Add Exploration input is visible.
   */
  async expectAddExplorationInputToBeVisible(): Promise<void> {
    await expect(this.page.locator(addExplorationInput)).toBeVisible();
  }

  /**
   * Shifts a collection node one position to the right.
   */
  async shiftNodeRight(index: number): Promise<void> {
    const titles = this.page.locator(collectionEditorNodeTitle);
    const expectedOrder = await titles.allTextContents();

    if (index < 0 || index >= expectedOrder.length - 1) {
      throw new Error(`Cannot shift node ${index} to the right.`);
    }

    [expectedOrder[index], expectedOrder[index + 1]] = [
      expectedOrder[index + 1],
      expectedOrder[index],
    ];

    await this.page
      .locator(collectionEditorNode)
      .nth(index)
      .locator(editorShiftRight)
      .click();

    await expect(titles).toHaveText(expectedOrder.map(title => title.trim()));
  }

  /**
   * Shifts a collection node one position to the left.
   */
  async shiftNodeLeft(index: number): Promise<void> {
    const titles = this.page.locator(collectionEditorNodeTitle);
    const expectedOrder = await titles.allTextContents();

    if (index <= 0 || index >= expectedOrder.length) {
      throw new Error(`Cannot shift node ${index} to the left.`);
    }

    [expectedOrder[index - 1], expectedOrder[index]] = [
      expectedOrder[index],
      expectedOrder[index - 1],
    ];

    await this.page
      .locator(collectionEditorNode)
      .nth(index)
      .locator(editorShiftLeft)
      .click();

    await expect(titles).toHaveText(expectedOrder.map(title => title.trim()));
  }

  /**
   * Deletes a node from the collection.
   */
  async deleteNode(index: number): Promise<void> {
    const nodes = this.page.locator(collectionEditorNode);
    const nodeCount = await nodes.count();

    await nodes.nth(index).locator(editorDeleteNode).locator('span').click();

    await expect(nodes).toHaveCount(nodeCount - 1);
  }

  /**
   * Saves the collection as a draft.
   */
  async saveCollectionDraft(): Promise<void> {
    await this.page.locator(saveDraftButton).click();

    await expect(this.page.locator(saveModal)).toBeVisible();

    await this.page.locator(closeSaveModalButton).click();

    await expect(this.page.locator(saveModal)).toBeHidden();

    await expect(this.page.locator(saveInProgressLabel)).toBeHidden();

    await this.expectCollectionSaveDraftButtonDisabled();

    showMessage('Saved collection draft.');
  }

  /**
   * Verifies that the collection Save Draft button is disabled.
   */
  async expectCollectionSaveDraftButtonDisabled(): Promise<void> {
    await expect(this.page.locator(saveDraftButton)).toBeDisabled();
  }

  /**
   * Verifies that the collection Publish button is enabled.
   */
  async expectCollectionPublishButtonClickable(): Promise<void> {
    await expect(this.page.locator(editorPublishButton)).toBeEnabled();
  }

  /**
   * Verifies that the published collection has no unsaved changes.
   */
  async expectCollectionPublishButtonDisabled(): Promise<void> {
    await expect(this.page.locator(editorPublishButton)).toBeHidden();

    const publishChangesButton = this.page.locator(saveDraftButton);

    await expect(publishChangesButton).toContainText('Publish Changes');

    await expect(publishChangesButton).toBeDisabled();
  }

  /**
   * Sets the collection commit message.
   */
  async setCollectionCommitMessage(message: string): Promise<void> {
    await expect(this.page.locator(saveModal)).toBeVisible();

    const input = this.page.locator(commitMessageInput);
    await input.fill(message);
    await expect(input).toHaveValue(message);
  }

  /**
   * Opens the collection publication metadata modal.
   */
  async clickOnPublishCollectionButton(): Promise<void> {
    await this.page.locator(editorPublishButton).click();

    await expect(this.page.locator(editorTitleInput)).toBeVisible();
  }

  /**
   * Sets the collection title.
   */
  async setCollectionTitle(title: string): Promise<void> {
    const input = this.page.locator(editorTitleInput);
    await input.fill(title);
    await expect(input).toHaveValue(title);
  }

  /**
   * Sets the collection objective.
   */
  async setCollectionObjective(objective: string): Promise<void> {
    const input = this.page.locator(collectionEditorObjectiveInput);
    await input.fill(objective);
    await expect(input).toHaveValue(objective);
  }

  /**
   * Selects the collection category.
   */
  async setCollectionCategory(category: string): Promise<void> {
    const dropdown = this.page.locator(categoryFilterDropdown);

    await dropdown.locator('mat-select').click();

    await this.page.getByRole('option', {name: category, exact: true}).click();

    await expect(dropdown).toContainText(category);
  }

  /**
   * Saves publication metadata and publishes the collection.
   */
  async saveCollectionChanges(): Promise<void> {
    const button = this.page.locator(saveChangesButton);

    await expect(button).toBeEnabled();
    await button.click();

    await expect(button).toBeHidden();

    await expect(this.page.locator(saveInProgressLabel)).toBeHidden();

    await this.expectCollectionPublishButtonDisabled();

    showMessage('Saved changes and published collection.');
  }
}

export const CollectionEditorFactory = (page: Page): CollectionEditor => {
  return new CollectionEditor(page);
};
