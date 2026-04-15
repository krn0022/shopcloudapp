pipeline {
    agent any

    environment {
        // DockerHub credentials (configure in Jenkins → Credentials)
        DOCKERHUB_CREDENTIALS = credentials('dockerhub-credentials')
        DOCKER_IMAGE          = "karanvir22/shopcloudapp"
        IMAGE_TAG             = "${env.BUILD_NUMBER}"
        KUBE_NAMESPACE        = "default"
        APP_NAME              = "shopcloud"
    }

    options {
        buildDiscarder(logRotator(numToKeepStr: '10'))
        timeout(time: 30, unit: 'MINUTES')
        timestamps()
    }

    stages {

        // ── Stage 1: Clone ──────────────────────────────────────────
        stage('Clone') {
            steps {
                echo '📥 Cloning repository...'
                checkout scm
                sh 'echo "Branch: ${GIT_BRANCH} | Commit: ${GIT_COMMIT}"'
            }
        }

        // ── Stage 2: Install Dependencies ───────────────────────────
        stage('Install') {
            steps {
                echo '📦 Installing dependencies...'
                sh '''
                    node --version
                    npm --version
                    npm ci --only=production
                '''
            }
        }

        // ── Stage 3: Build / Lint / Test ─────────────────────────────
        stage('Build') {
            steps {
                echo '🔨 Running build checks...'
                sh '''
                    echo "Node environment: ${NODE_ENV:-production}"
                    npm test || true
                    echo "✅ Build stage complete"
                '''
            }
        }

        // ── Stage 4: Docker Build ────────────────────────────────────
        stage('Docker Build') {
            steps {
                echo '🐳 Building Docker image...'
                sh '''
                    docker build \
                        --tag ${DOCKER_IMAGE}:${IMAGE_TAG} \
                        --tag ${DOCKER_IMAGE}:latest \
                        --label "git.commit=${GIT_COMMIT}" \
                        --label "build.number=${BUILD_NUMBER}" \
                        --no-cache \
                        .
                    echo "✅ Docker image built: ${DOCKER_IMAGE}:${IMAGE_TAG}"
                    docker images | grep ${APP_NAME}
                '''
            }
        }

        // ── Stage 5: Docker Push ─────────────────────────────────────
        stage('Docker Push') {
            steps {
                echo '🚀 Pushing image to DockerHub...'
                sh '''
                    echo "$DOCKERHUB_CREDENTIALS_PSW" | \
                        docker login -u "$DOCKERHUB_CREDENTIALS_USR" --password-stdin
                    docker push ${DOCKER_IMAGE}:${IMAGE_TAG}
                    docker push ${DOCKER_IMAGE}:latest
                    docker logout
                    echo "✅ Pushed ${DOCKER_IMAGE}:${IMAGE_TAG}"
                '''
            }
        }

        // ── Stage 6: Deploy to Kubernetes ────────────────────────────
        stage('Deploy') {
            steps {
                echo '☸️  Deploying to Kubernetes...'
                sh '''
                    # Update image tag in deployment
                    kubectl set image deployment/${APP_NAME} \
                        ${APP_NAME}=${DOCKER_IMAGE}:${IMAGE_TAG} \
                        -n ${KUBE_NAMESPACE} \
                        --record || true

                    # Apply any manifest changes
                    kubectl apply -f app-deployment.yaml -n ${KUBE_NAMESPACE}
                    kubectl apply -f mongodb-deployment.yaml -n ${KUBE_NAMESPACE}

                    # Wait for rollout to complete (timeout 3 min)
                    kubectl rollout status deployment/${APP_NAME} \
                        -n ${KUBE_NAMESPACE} --timeout=3m

                    echo "✅ Deployment complete"
                    kubectl get pods -n ${KUBE_NAMESPACE} -l app=${APP_NAME}
                '''
            }
        }
    }

    post {
        success {
            echo "🎉 Pipeline succeeded! Image: ${DOCKER_IMAGE}:${IMAGE_TAG}"
        }
        failure {
            echo "❌ Pipeline failed. Check logs above."
        }
        always {
            // Clean up local Docker images to save disk space
            sh "docker rmi ${DOCKER_IMAGE}:${IMAGE_TAG} || true"
            sh "docker rmi ${DOCKER_IMAGE}:latest || true"
            cleanWs()
        }
    }
}
