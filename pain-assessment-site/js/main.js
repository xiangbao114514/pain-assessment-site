// 疼痛评估系统主JavaScript文件

document.addEventListener('DOMContentLoaded', function() {
    // DOM元素
    const form = document.getElementById('painForm');
    const resetBtn = document.getElementById('resetBtn');
    const submitBtn = document.getElementById('submitBtn');
    const modal = document.getElementById('resultModal');
    const closeBtn = document.querySelector('.close');
    const finalScore = document.getElementById('finalScore');
    const painLevelText = document.getElementById('painLevelText');
    const painLevelDesc = document.getElementById('painLevelDesc');
    const summaryText = document.getElementById('summaryText');
    const adviceText = document.getElementById('adviceText');
    const nextSteps = document.getElementById('nextSteps');
    const printBtn = document.getElementById('printBtn');
    const saveBtn = document.getElementById('saveBtn');
    const newAssessmentBtn = document.getElementById('newAssessmentBtn');
    const progressRing = document.querySelector('.progress-ring-foreground');
    const bodyParts = document.querySelectorAll('.body-part');
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    const navMenu = document.querySelector('.nav-menu');

    // 移动菜单切换
    if (mobileMenuBtn && navMenu) {
        mobileMenuBtn.addEventListener('click', function() {
            navMenu.classList.toggle('active');
        });
    }

    // 身体部位点击事件
    bodyParts.forEach(part => {
        part.addEventListener('click', function() {
            const partName = this.dataset.part;
            const radioId = `part_${partName}`;
            const radio = document.getElementById(radioId);
            
            if (radio) {
                radio.checked = true;
                // 更新所有选项的选中状态
                document.querySelectorAll('[name="pain_part"]').forEach(r => {
                    const label = r.closest('label');
                    if (label) {
                        label.classList.toggle('selected', r.checked);
                    }
                });
                
                // 添加选中效果到身体部位
                bodyParts.forEach(p => p.classList.remove('selected'));
                this.classList.add('selected');
            }
        });
    });

    // 重置表单
    resetBtn.addEventListener('click', function() {
        if (confirm('确定要重置所有选项吗？')) {
            form.reset();
            bodyParts.forEach(part => part.classList.remove('selected'));
            // 重置所有选项的选中样式
            document.querySelectorAll('.option-content').forEach(option => {
                option.classList.remove('selected');
            });
        }
    });

    // 表单提交
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // 验证所有必填项
        const painExists = document.querySelector('[name="pain_exists"]:checked');
        const painLevel = document.querySelector('[name="pain_level"]:checked');
        const painPart = document.querySelector('[name="pain_part"]:checked');
        
        if (!painExists || !painLevel || !painPart) {
            alert('请完成所有必填问题！');
            return;
        }
        
        // 计算总分
        const score = calculateScore();
        
        // 更新弹窗内容
        updateResultModal(score);
        
        // 显示弹窗
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
    });

    // 计算总分
    function calculateScore() {
        let total = 0;
        
        // 问题1：是否疼痛
        const painExists = parseInt(document.querySelector('[name="pain_exists"]:checked').value);
        total += painExists;
        
        // 问题2：疼痛程度
        const painLevel = parseInt(document.querySelector('[name="pain_level"]:checked').value);
        total += painLevel;
        
        // 问题3：疼痛部位
        const painPart = parseInt(document.querySelector('[name="pain_part"]:checked').value);
        total += painPart;
        
        return total;
    }

    // 更新弹窗内容
    function updateResultModal(score) {
        // 更新分数
        finalScore.textContent = score;
        
        // 更新进度环
        const maxScore = 8; // 最大可能分数
        const circumference = 2 * Math.PI * 90;
        const offset = circumference - (score / maxScore) * circumference;
        progressRing.style.strokeDasharray = `${circumference} ${circumference}`;
        progressRing.style.strokeDashoffset = offset;
        
        // 根据分数设置疼痛级别
        let level, levelText, levelDesc, summary, advice;
        
        if (score <= 2) {
            level = '轻微';
            levelText = '轻度疼痛';
            levelDesc = '您的疼痛程度较轻';
            summary = `根据您的评估，总分为${score}分，属于轻度疼痛范围。`;
            advice = '建议适当休息，观察疼痛变化。可以尝试热敷或冷敷缓解不适。';
        } else if (score <= 4) {
            level = '中等';
            levelText = '中度疼痛';
            levelDesc = '您的疼痛需要关注';
            summary = `根据您的评估，总分为${score}分，属于中度疼痛范围。`;
            advice = '建议咨询医护人员，可能需要适当的药物治疗。避免剧烈运动，注意休息。';
        } else {
            level = '严重';
            levelText = '重度疼痛';
            levelDesc = '您的疼痛需要及时处理';
            summary = `根据您的评估，总分为${score}分，属于重度疼痛范围。`;
            advice = '建议立即就医，进行专业评估和治疗。不要自行用药，及时联系医生。';
        }
        
        // 更新文本内容
        painLevelText.textContent = levelText;
        painLevelDesc.textContent = levelDesc;
        summaryText.textContent = summary;
        adviceText.textContent = advice;
        
        // 更新后续步骤
        updateNextSteps(score, level);
        
        // 更新弹窗样式
        updateModalStyle(level);
    }

    // 更新后续步骤
    function updateNextSteps(score, level) {
        const steps = [];
        
        if (score <= 2) {
            steps.push('继续观察疼痛变化');
            steps.push('保持适当休息');
            steps.push('如疼痛持续超过24小时请咨询医生');
        } else if (score <= 4) {
            steps.push('预约医生进行咨询');
            steps.push('记录疼痛时间和症状变化');
            steps.push('避免可能加重疼痛的活动');
            steps.push('考虑物理治疗或按摩');
        } else {
            steps.push('立即联系医生或前往急诊');
            steps.push('记录详细的症状信息');
            steps.push('让家人或朋友知道您的情况');
            steps.push('准备就医的相关资料');
        }
        
        steps.push('保存本次评估记录以供医生参考');
        
        // 清空并重新添加列表项
        nextSteps.innerHTML = '';
        steps.forEach(step => {
            const li = document.createElement('li');
            li.textContent = step;
            nextSteps.appendChild(li);
        });
    }

    // 更新弹窗样式
    function updateModalStyle(level) {
        const modalContent = document.getElementById('modalContent');
        const progressRing = document.querySelector('.progress-ring-foreground');
        
        // 移除所有样式类
        modalContent.classList.remove('mild-pain', 'moderate-pain', 'severe-pain');
        progressRing.classList.remove('mild-pain', 'moderate-pain', 'severe-pain');
        
        // 添加对应样式类
        let styleClass, ringColor;
        if (level === '轻微') {
            styleClass = 'mild-pain';
            ringColor = '#2ecc71';
        } else if (level === '中等') {
            styleClass = 'moderate-pain';
            ringColor = '#f39c12';
        } else {
            styleClass = 'severe-pain';
            ringColor = '#e74c3c';
        }
        
        modalContent.classList.add(styleClass);
        progressRing.style.stroke = ringColor;
    }

    // 关闭弹窗
    closeBtn.addEventListener('click', function() {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    });

    // 点击弹窗外部关闭
    window.addEventListener('click', function(e) {
        if (e.target === modal) {
            modal.style.display = 'none';
            document.body.style.overflow = 'auto';
        }
    });

    // 打印结果
    printBtn.addEventListener('click', function() {
        const printContent = `
            <html>
                <head>
                    <title>疼痛评估结果</title>
                    <style>
                        body { font-family: Arial, sans-serif; padding: 20px; }
                        .header { text-align: center; margin-bottom: 30px; }
                        .score { font-size: 48px; font-weight: bold; text-align: center; margin: 20px 0; }
                        .section { margin: 20px 0; padding: 15px; border: 1px solid #ddd; }
                        .section h3 { margin-top: 0; color: #333; }
                        .footer { margin-top: 40px; text-align: center; color: #666; font-size: 12px; }
                    </style>
                </head>
                <body>
                    <div class="header">
                        <h1>疼痛评估结果报告</h1>
                        <p>评估时间: ${new Date().toLocaleString()}</p>
                    </div>
                    
                    <div class="score">
                        疼痛评分: ${finalScore.textContent}分
                    </div>
                    
                    <div class="section">
                        <h3>评估总结</h3>
                        <p>${summaryText.textContent}</p>
                    </div>
                    
                    <div class="section">
                        <h3>专业建议</h3>
                        <p>${adviceText.textContent}</p>
                    </div>
                    
                    <div class="section">
                        <h3>后续步骤</h3>
                        <ul>
                            ${Array.from(nextSteps.children).map(li => `<li>${li.textContent}</li>`).join('')}
                        </ul>
                    </div>
                    
                    <div class="footer">
                        <p>本报告由疼痛评估系统生成，仅供参考，不能替代专业医疗建议。</p>
                        <p>如有医疗紧急情况，请立即联系医生或拨打急救电话。</p>
                    </div>
                </body>
            </html>
        `;
        
        const printWindow = window.open('', '_blank');
        printWindow.document.write(printContent);
        printWindow.document.close();
        printWindow.print();
    });

    // 保存记录（模拟）
    saveBtn.addEventListener('click', function() {
        const record = {
            date: new Date().toLocaleString(),
            score: parseInt(finalScore.textContent),
            summary: summaryText.textContent,
            advice: adviceText.textContent
        };
        
        // 获取现有记录
        let records = JSON.parse(localStorage.getItem('painRecords') || '[]');
        records.push(record);
        
        // 保存到本地存储
        localStorage.setItem('painRecords', JSON.stringify(records));
        
        // 显示成功消息
        const originalText = saveBtn.innerHTML;
        saveBtn.innerHTML = '<i class="fas fa-check"></i> 已保存';
        saveBtn.disabled = true;
        
        setTimeout(() => {
            saveBtn.innerHTML = originalText;
            saveBtn.disabled = false;
        }, 2000);
    });

    // 新的评估
    newAssessmentBtn.addEventListener('click', function() {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
        form.reset();
        
        // 滚动到表单顶部
        document.querySelector('#assessment-form').scrollIntoView({
            behavior: 'smooth'
        });
    });

    // 选项点击效果
    document.querySelectorAll('.option-btn input').forEach(input => {
        input.addEventListener('change', function() {
            // 移除所有选中状态
            document.querySelectorAll('.option-btn .option-content').forEach(content => {
                content.classList.remove('selected');
            });
            
            // 添加当前选中状态
            if (this.checked) {
                this.nextElementSibling.classList.add('selected');
            }
        });
    });

    // 量表选项点击效果
    document.querySelectorAll('.scale-option input').forEach(input => {
        input.addEventListener('change', function() {
            // 移除所有选中状态
            document.querySelectorAll('.scale-option .scale-point').forEach(point => {
                point.classList.remove('selected');
            });
            
            // 添加当前选中状态
            if (this.checked) {
                this.nextElementSibling.classList.add('selected');
            }
        });
    });

    // 键盘快捷键
    document.addEventListener('keydown', function(e) {
        // ESC关闭弹窗
        if (e.key === 'Escape' && modal.style.display === 'block') {
            modal.style.display = 'none';
            document.body.style.overflow = 'auto';
        }
        
        // Ctrl+Enter提交表单
        if (e.ctrlKey && e.key === 'Enter') {
            submitBtn.click();
        }
    });

    // 表单验证样式
    form.addEventListener('invalid', function(e) {
        e.preventDefault();
        const element = e.target;
        element.style.borderColor = '#e74c3c';
        element.style.boxShadow = '0 0 0 3px rgba(231, 76, 60, 0.1)';
        
        // 3秒后恢复
        setTimeout(() => {
            element.style.borderColor = '';
            element.style.boxShadow = '';
        }, 3000);
    }, true);
});

// 添加CSS类用于不同疼痛级别的样式
const style = document.createElement('style');
style.textContent = `
    .mild-pain .modal-header h2 { color: #2ecc71; }
    .moderate-pain .modal-header h2 { color: #f39c12; }
    .severe-pain .modal-header h2 { color: #e74c3c; }
    
    .body-part.selected {
        background: rgba(52, 152, 219, 0.3);
        border-color: #3498db;
        transform: scale(1.2);
    }
    
    .option-content.selected {
        background: #e3f2fd;
        border-color: #3498db;
        color: #3498db;
    }
    
    .scale-point.selected {
        background: #3498db;
        color: white;
        border-color: #3498db;
        transform: scale(1.2);
    }
`;
document.head.appendChild(style);